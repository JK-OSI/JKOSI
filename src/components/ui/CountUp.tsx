'use client'

import { useEffect, useRef, useState } from 'react'

const DURATION = 1200

/** Counts up to `value` the first time it scrolls into view. */
export default function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [progress, setProgress] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let start: number | null = null
    const tick = (t: number) => {
      start ??= t
      const p = Math.min(1, (t - start) / DURATION)
      setProgress(1 - Math.pow(1 - p, 3))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return
      io.disconnect()
      frame = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return <span ref={ref}>{Math.round(value * progress).toLocaleString('en-IN')}</span>
}
