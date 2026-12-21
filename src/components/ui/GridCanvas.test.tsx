import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { media } from '@/test/setup'
import GridCanvas from './GridCanvas'

let raf: ReturnType<typeof vi.fn>
beforeEach(() => {
  raf = vi.fn(() => 1)
  vi.stubGlobal('requestAnimationFrame', raf)
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})
afterEach(() => {
  media.reducedMotion = false
  Object.defineProperty(document, 'hidden', { configurable: true, value: false })
  vi.unstubAllGlobals()
})

test('draws once and does not loop under reduced motion', () => {
  media.reducedMotion = true
  render(<GridCanvas variant="hero" animate />)
  expect(raf.mock.calls.length).toBeLessThanOrEqual(1)
})

test('stops requesting frames when the tab is hidden', () => {
  render(<GridCanvas variant="hero" animate />)
  expect(raf).toHaveBeenCalled()
  const step = raf.mock.calls.at(-1)![0] as FrameRequestCallback
  Object.defineProperty(document, 'hidden', { configurable: true, value: true })
  act(() => { document.dispatchEvent(new Event('visibilitychange')) })
  raf.mockClear()
  act(() => step(16))
  expect(raf).not.toHaveBeenCalled()
})

test('is hidden from assistive tech', () => {
  const { container } = render(<GridCanvas variant="strip" />)
  expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
})
