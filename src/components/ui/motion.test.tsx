import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { media } from '@/test/setup'
import CountUp from './CountUp'
import PointerGlow from './PointerGlow'
import Reveal from './Reveal'
import Card from './Card'

let frames: FrameRequestCallback[] = []
beforeEach(() => {
  frames = []
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})
afterEach(() => {
  media.reducedMotion = false
  vi.unstubAllGlobals()
})
const step = (t: number) => act(() => { const now = frames; frames = []; now.forEach(f => f(t)) })

describe('CountUp', () => {
  test('counts from zero and lands exactly on the real value', () => {
    const { container } = render(<CountUp value={1234} />)
    step(0)
    expect(container).toHaveTextContent('0')
    step(400)
    expect(container.textContent).not.toBe('1,234')
    step(5000)
    expect(container).toHaveTextContent('1,234')
    expect(frames).toHaveLength(0)
  })

  test('shows the value straight away under reduced motion', () => {
    media.reducedMotion = true
    const { container } = render(<CountUp value={42} />)
    expect(container).toHaveTextContent('42')
    expect(frames).toHaveLength(0)
  })
})

test('PointerGlow moves the light on the card under the pointer', () => {
  render(<><PointerGlow /><Card interactive data-testid="card">x</Card></>)
  fireEvent.pointerMove(screen.getByText('x'), { clientX: 30, clientY: 40 })
  expect(screen.getByTestId('card').style.getPropertyValue('--mx')).toBe('30px')
  expect(screen.getByTestId('card').style.getPropertyValue('--my')).toBe('40px')
})

test('Reveal marks itself shown so the animations inside can start', () => {
  render(<Reveal><p>hello</p></Reveal>)
  expect(screen.getByText('hello').closest('.jk-reveal')).toHaveAttribute('data-shown')
})
