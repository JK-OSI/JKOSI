'use client'

import { useEffect, useRef } from 'react'

const CLICKABLE = 'a, button:not(:disabled), summary, label, [role="button"]'

/** A soft ring that trails the mouse and grows over clickable things. The real pointer is styled in globals.css. */
export default function CursorRing() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ring = ref.current
    if (!ring || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let frame = 0
    let x = 0, y = 0, toX = 0, toY = 0

    const follow = () => {
      x += (toX - x) * 0.2
      y += (toY - y) * 0.2
      const arrived = Math.abs(toX - x) + Math.abs(toY - y) < 0.3
      if (arrived) { x = toX; y = toY }
      ring.style.translate = `${x}px ${y}px`
      frame = arrived ? 0 : requestAnimationFrame(follow)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      toX = e.clientX
      toY = e.clientY
      if (!ring.hasAttribute('data-on')) { x = toX; y = toY } // appear at the pointer, don't fly in
      ring.toggleAttribute('data-on', true)
      ring.toggleAttribute('data-active', e.target instanceof Element && !!e.target.closest(CLICKABLE))
      if (!frame) frame = requestAnimationFrame(follow)
    }
    const onLeave = () => ring.removeAttribute('data-on')

    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <div ref={ref} aria-hidden="true" data-testid="cursor-ring" className="jk-cursor-ring" />
}
