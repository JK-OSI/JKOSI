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

  test.each([[75, 18], [23, 13]])('hero fills from the bottom, low in the middle and rising smoothly to both corners (%i x %i)', (cols, rows) => {
    const { levels } = buildGrid(cols, rows, 'hero', 7)
    const heights = Array.from({ length: cols }, (_, x) => {
      const column = levels.map(r => r[x])
      const top = column.findIndex(l => l > 0)
      expect(column.slice(top).every(l => l > 0)).toBe(true) // solid down to the bottom row
      return rows - top
    })
    const middle = Math.floor(cols / 2)
    expect(heights).toEqual([...heights].reverse())
    for (let x = 1; x <= middle; x++) expect(heights[x]).toBeLessThanOrEqual(heights[x - 1]) // no bumps
    expect(heights[middle]).toBeLessThan(rows / 2)
    expect(heights[0]).toBeGreaterThan(rows * 0.85)
  })

  test('strip has full alpha everywhere', () => {
    const { alpha } = buildGrid(60, 12, 'strip', 3)
    for (const row of alpha) for (const a of row) expect(a).toBe(1)
  })
})
