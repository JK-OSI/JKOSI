'use client'

import { useEffect, useRef } from 'react'
import { buildGrid, HEAT_RAMP, type GridVariant } from '@/lib/grid'

interface Props {
  variant: GridVariant
  animate?: boolean
  cell?: number
  gap?: number
  seed?: number
  className?: string
}

export default function GridCanvas({ variant, animate = false, cell = 12, gap = 4, seed = 7, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const shouldAnimate = animate && !reduced
    const step = cell + gap
    let grid = buildGrid(1, 1, variant, seed)
    let cols = 0
    let rows = 0
    let frame = 0
    let visible = true

    const layout = () => {
      const parent = canvas.parentElement
      const w = parent?.clientWidth || canvas.clientWidth || 1200
      const h = parent?.clientHeight || canvas.clientHeight || 300
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform?.(dpr, 0, 0, dpr, 0, 0)
      cols = Math.max(1, Math.ceil(w / step)) // the last column may be clipped, so no gap shows at the edge
      rows = Math.max(1, Math.floor(h / step))
      grid = buildGrid(cols, rows, variant, seed)
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, cols * step, rows * step)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let level = grid.levels[y][x]
          if (shouldAnimate && level && Math.sin(t * 0.0018 + grid.seeds[y][x] * 60) > 0.985) level = Math.min(5, level + 1)
          ctx.globalAlpha = grid.alpha[y][x]
          ctx.fillStyle = HEAT_RAMP[level]
          ctx.beginPath()
          if (ctx.roundRect) ctx.roundRect(x * step, y * step, cell, cell, 3)
          else ctx.rect(x * step, y * step, cell, cell)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const running = () => shouldAnimate && visible && !document.hidden
    const loop = (t: number) => {
      draw(t)
      frame = running() ? requestAnimationFrame(loop) : 0
    }
    const resume = () => {
      if (running() && !frame) frame = requestAnimationFrame(loop)
    }
    const onVisibility = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      } else resume()
    }

    layout()
    draw(0)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      } else resume()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', onVisibility)

    const ro = new ResizeObserver(() => {
      layout()
      draw(0)
    })
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [variant, animate, cell, gap, seed])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}
