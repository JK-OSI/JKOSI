import { describe, expect, test } from 'vitest'
import { buildGrid, HEAT_RAMP } from './grid'

describe('buildGrid', () => {
  test('is deterministic for a seed', () => {
    expect(buildGrid(75, 18, 'hero', 1)).toEqual(buildGrid(75, 18, 'hero', 1))
  })

  test('levels are integers between 0 and 5', () => {
    for (const v of ['hero', 'strip', 'noise'] as const) {
      const { levels } = buildGrid(40, 12, v, 7)
      for (const row of levels) for (const l of row) {
        expect(Number.isInteger(l)).toBe(true)
        expect(l).toBeGreaterThanOrEqual(0)
        expect(l).toBeLessThanOrEqual(5)
      }
    }
    expect(HEAT_RAMP).toHaveLength(6)
  })

  test('hero is spread evenly: every column has the same mix of squares, with no peaks', () => {
    const cols = 75, rows = 18
    const { levels, alpha } = buildGrid(cols, rows, 'hero', 7)
    const mix = (x: number) => levels.map(r => r[x]).sort().join('')
    for (let x = 1; x < cols; x++) expect(mix(x)).toBe(mix(0))
    // Top and bottom halves carry a similar share too.
    const lit = (from: number, to: number) => levels.slice(from, to).flat().filter(l => l > 0).length
    expect(Math.abs(lit(0, rows / 2) / lit(rows / 2, rows) - 1)).toBeLessThan(0.15)
    for (const a of alpha.flat()) expect(a).toBe(1)
  })

  test('strip has full alpha everywhere', () => {
    const { alpha } = buildGrid(60, 12, 'strip', 3)
    for (const row of alpha) for (const a of row) expect(a).toBe(1)
  })
})
