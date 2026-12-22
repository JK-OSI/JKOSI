'use client'

import { useEffect } from 'react'

/** Tells the .jk-card under the pointer where the light is (see globals.css). One listener for the whole page. */
export default function PointerGlow() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = e.target instanceof Element ? e.target.closest<HTMLElement>('.jk-card') : null
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - box.left}px`)
      card.style.setProperty('--my', `${e.clientY - box.top}px`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])
  return null
}
