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

  test('hero has a taller peak near 63% than at the left edge', () => {
    const cols = 75, rows = 18
    const { levels } = buildGrid(cols, rows, 'hero', 1)
    const horizon = Math.floor(rows * 0.66)
    const litAbove = (x: number) => levels.slice(0, horizon).filter(r => r[x] > 0).length
    expect(litAbove(Math.round(cols * 0.63))).toBeGreaterThan(litAbove(0))
  })

  test('hero reflection is dim', () => {
    const rows = 18
    const { alpha } = buildGrid(75, rows, 'hero', 1)
    for (let y = Math.floor(rows * 0.66); y < rows; y++) for (const a of alpha[y]) expect(a).toBeLessThanOrEqual(0.45)
  })

  test('strip has full alpha everywhere', () => {
    const { alpha } = buildGrid(60, 12, 'strip', 3)
    for (const row of alpha) for (const a of row) expect(a).toBe(1)
  })
})
