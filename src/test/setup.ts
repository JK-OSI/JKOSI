import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => cleanup())

export const routerPush = vi.fn()
export const routerReplace = vi.fn()

// One stable object, like the real hook: effects that depend on the router must not re-run every render.
const router = { push: routerPush, replace: routerReplace, back: vi.fn(), refresh: vi.fn() }

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
  notFound: () => { throw new Error('NEXT_NOT_FOUND') },
}))

// Tests flip this to emulate prefers-reduced-motion.
export const media = { reducedMotion: false }

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? media.reducedMotion : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
})

class IO {
  constructor(private cb: IntersectionObserverCallback) {}
  observe(el: Element) {
    this.cb([{ isIntersecting: true, target: el } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
  }
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}
Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: IO })
Object.defineProperty(globalThis, 'IntersectionObserver', { writable: true, value: IO })

class RO { observe() {} unobserve() {} disconnect() {} }
Object.defineProperty(globalThis, 'ResizeObserver', { writable: true, value: RO })

export const canvasCalls: string[] = []
HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy({}, {
    get: (_t, prop) => {
      if (typeof prop !== 'string') return undefined
      return (...args: unknown[]) => { canvasCalls.push(prop); void args }
    },
    set: () => true,
  })
} as unknown as typeof HTMLCanvasElement.prototype.getContext
