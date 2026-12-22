// Pure maths for the "contribution grid" artwork. Rendering lives in GridCanvas.

export const HEAT_RAMP = ['#121212', '#3a1a0c', '#7a2d0f', '#c4461a', '#ff6a2b', '#ffc29e'] as const

export type GridVariant = 'hero' | 'strip' | 'noise'

export interface GridData {
  levels: number[][]
  alpha: number[][]
  /** per-cell random in [0,1), used for twinkle phase */
  seeds: number[][]
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Share of each hero column at or above a level, brightest first.
const HERO_MIX: [level: number, upTo: number][] = [[5, 0.06], [4, 0.17], [3, 0.31], [2, 0.45], [1, 0.6]]

const stripRidge = (u: number) =>
  0.3 + 0.25 * Math.sin(u * 7) + 0.45 * Math.exp(-Math.pow((u - 0.65) / 0.1, 2))

const clampLevel = (n: number) => Math.max(0, Math.min(5, Math.round(n)))

export function buildGrid(cols: number, rows: number, variant: GridVariant, seed: number): GridData {
  const rand = mulberry32(seed)
  const levels: number[][] = []
  const alpha: number[][] = []
  const seeds: number[][] = []
  for (let y = 0; y < rows; y++) {
    levels.push(new Array(cols).fill(0))
    alpha.push(new Array(cols).fill(1))
    seeds.push(Array.from({ length: cols }, () => rand()))
  }

  if (variant === 'noise') {
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = seeds[y][x]
      levels[y][x] = v > 0.93 ? 4 : v > 0.8 ? 2 : v > 0.6 ? 1 : 0
    }
    return { levels, alpha, seeds }
  }

  if (variant === 'strip') {
    for (let x = 0; x < cols; x++) {
      const peak = Math.round(Math.min(1, Math.max(0, stripRidge(x / cols))) * rows)
      for (let y = 0; y < rows; y++) {
        const up = rows - y
        if (up > peak) continue
        const n = peak - up
        levels[y][x] = clampLevel(n === 0 ? 5 : n < 2 ? 4 : n < 5 ? 3 : seeds[y][x] > 0.5 ? 2 : 1)
      }
    }
    return { levels, alpha, seeds }
  }

  // hero: every column gets the same mix of levels in a shuffled order, so no area stands out
  for (let x = 0; x < cols; x++) {
    const order = Array.from({ length: rows }, (_, y) => y).sort((a, b) => seeds[a][x] - seeds[b][x])
    order.forEach((y, i) => {
      levels[y][x] = HERO_MIX.find(([, upTo]) => (i + 0.5) / rows < upTo)?.[0] ?? 0
    })
  }
  return { levels, alpha, seeds }
}
