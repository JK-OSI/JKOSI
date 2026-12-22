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

  test.each([[90, 18], [23, 13]])('hero is a soft glow: dense at the bottom, dissolving upward, higher at the corners (%i x %i)', (cols, rows) => {
    const { levels, alpha } = buildGrid(cols, rows, 'hero', 7)
    const share = (cells: number[]) => cells.filter(l => l > 0).length / cells.length
    const third = Math.floor(rows / 3)
    const top = share(levels.slice(0, third).flat())
    const mid = share(levels.slice(third, 2 * third).flat())
    const bottom = share(levels.slice(2 * third).flat())
    expect(bottom).toBeGreaterThan(mid)
    expect(mid).toBeGreaterThan(top)
    // Corners reach higher than the centre.
    const upper = levels.slice(0, Math.floor(rows / 2))
    const edge = Math.floor(cols / 5)
    const corners = upper.flatMap(r => [...r.slice(0, edge), ...r.slice(-edge)])
    const centre = upper.flatMap(r => r.slice(2 * edge, 3 * edge))
    expect(share(corners)).toBeGreaterThan(share(centre))
    // Calm: bright squares stay rare, and the top row melts into the page.
    expect(levels.flat().filter(l => l >= 4).length / (cols * rows)).toBeLessThan(0.08)
    expect(Math.max(...alpha[0])).toBeLessThan(Math.min(...alpha[rows - 1]))
  })

  test('strip has full alpha everywhere', () => {
    const { alpha } = buildGrid(60, 12, 'strip', 3)
    for (const row of alpha) for (const a of row) expect(a).toBe(1)
  })
})
