import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import CursorRing from './CursorRing'

let frames: FrameRequestCallback[] = []
const setup = (mouse: boolean) => {
  vi.stubGlobal('matchMedia', () => ({ matches: mouse }))
  render(<><CursorRing /><a href="/x">link</a><p>text</p></>)
  return screen.getByTestId('cursor-ring')
}
const settle = () => act(() => { for (let i = 0; i < 200 && frames.length; i++) { const now = frames; frames = []; now.forEach(f => f(i * 16)) } })

beforeEach(() => {
  frames = []
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})
afterEach(() => vi.unstubAllGlobals())

test('follows the mouse, then stops asking for frames once it catches up', () => {
  const ring = setup(true)
  fireEvent.pointerMove(screen.getByText('text'), { clientX: 10, clientY: 10, pointerType: 'mouse' })
  fireEvent.pointerMove(screen.getByText('text'), { clientX: 200, clientY: 120, pointerType: 'mouse' })
  settle()
  expect(ring.style.translate).toBe('200px 120px')
  expect(ring).toHaveAttribute('data-on')
  expect(frames).toHaveLength(0)
})

test('grows over links and shrinks back over text', () => {
  const ring = setup(true)
  fireEvent.pointerMove(screen.getByText('link'), { clientX: 5, clientY: 5 })
  expect(ring).toHaveAttribute('data-active')
  fireEvent.pointerMove(screen.getByText('text'), { clientX: 5, clientY: 5 })
  expect(ring).not.toHaveAttribute('data-active')
})

test('stays off for touch screens and reduced motion, and is hidden from screen readers', () => {
  const ring = setup(false)
  fireEvent.pointerMove(screen.getByText('link'), { clientX: 5, clientY: 5 })
  expect(ring).not.toHaveAttribute('data-on')
  expect(ring).toHaveAttribute('aria-hidden', 'true')
})
