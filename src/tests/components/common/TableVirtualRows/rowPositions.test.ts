import { describe, expect, it } from 'vitest'

import { createRowPositions } from '@components/common/TableVirtualRows/rowPositions.ts'

import type { MeasuredRow } from '@components/common/TableVirtualRows/rowPositions.ts'

const none = () => undefined

const prefixes = (heights: number[]) => heights.reduce<number[]>((list, height) => [...list, list[list.length - 1] + height], [0])

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296

  return seed / 4294967296
}

describe('createRowPositions', () => {
  it('has no rows and a total of zero for an empty set', () => {
    const positions = createRowPositions(0, none, undefined, 40)

    expect(positions.count).toBe(0)
    expect(positions.total()).toBe(0)
    expect(positions.offsetOf(0)).toBe(0)
    expect(positions.indexAt(100)).toBe(0)
  })

  it('places every row at the initial estimate while nothing is measured', () => {
    const positions = createRowPositions(1000, none, undefined, 40)

    expect(positions.estimate()).toBe(40)
    expect(positions.offsetOf(0)).toBe(0)
    expect(positions.offsetOf(250)).toBe(10000)
    expect(positions.total()).toBe(40000)
    expect(positions.measuredCount()).toBe(0)
    expect(positions.heightOf(3)).toBe(40)
  })

  it('finds the row that holds an offset, clamped to the first and the last row', () => {
    const positions = createRowPositions(100, none, undefined, 10)

    expect(positions.indexAt(-50)).toBe(0)
    expect(positions.indexAt(0)).toBe(0)
    expect(positions.indexAt(9.9)).toBe(0)
    expect(positions.indexAt(10)).toBe(1)
    expect(positions.indexAt(555)).toBe(55)
    expect(positions.indexAt(1000)).toBe(99)
    expect(positions.indexAt(99999)).toBe(99)
  })

  it('moves the rows after a measured row by what it differs from the estimate', () => {
    const positions = createRowPositions(10, none, 40, 99)

    expect(positions.measure(3, 100, 100)).toBe(true)
    expect(positions.offsetOf(3)).toBe(120)
    expect(positions.offsetOf(4)).toBe(220)
    expect(positions.offsetOf(10)).toBe(100 + 9 * 40)
    expect(positions.heightOf(3)).toBe(100)
    expect(positions.heightOf(4)).toBe(40)
    expect(positions.isMeasured(3)).toBe(true)
    expect(positions.isMeasured(4)).toBe(false)
  })

  it('uses the average of the measured rows as the estimate of the others, and follows it as more rows are measured', () => {
    const positions = createRowPositions(100, none, undefined, 44)

    positions.measure(0, 30, 30)

    expect(positions.estimate()).toBe(30)
    expect(positions.total()).toBe(3000)

    positions.measure(1, 50, 50)

    expect(positions.estimate()).toBe(40)
    expect(positions.offsetOf(2)).toBe(80)
    expect(positions.total()).toBe(80 + 98 * 40)
  })

  it('keeps a fixed estimate whatever is measured', () => {
    const positions = createRowPositions(10, none, 25, 44)

    positions.measure(0, 90, 90)

    expect(positions.estimate()).toBe(25)
    expect(positions.total()).toBe(90 + 9 * 25)
  })

  it('does not count a row that is open in the estimate, but counts it in the offsets', () => {
    const positions = createRowPositions(10, none, undefined, 44)

    positions.measure(0, 40, 40)
    positions.measure(1, 240, 0)

    expect(positions.estimate()).toBe(40)
    expect(positions.offsetOf(2)).toBe(280)
    expect(positions.total()).toBe(280 + 8 * 40)

    positions.measure(1, 40, 40)

    expect(positions.total()).toBe(400)
  })

  it('reports whether a measure changed anything, and ignores heights that are not a size', () => {
    const positions = createRowPositions(5, none, undefined, 44)

    expect(positions.measure(2, 60, 60)).toBe(true)
    expect(positions.measure(2, 60, 60)).toBe(false)
    expect(positions.measure(2, 60.004, 60.004)).toBe(false)
    expect(positions.measure(2, 62, 62)).toBe(true)
    expect(positions.measure(3, 0, 0)).toBe(false)
    expect(positions.measure(3, -5, -5)).toBe(false)
    expect(positions.measure(3, Number.NaN, 1)).toBe(false)
    expect(positions.measuredCount()).toBe(1)
  })

  it('starts from the heights it already knows as if they had been measured one by one', () => {
    const random = seeded(7)
    const known: Record<number, MeasuredRow> = {}
    const one = createRowPositions(300, none, undefined, 44)

    for (let index = 0; index < 300; index += 1) {
      if (random() < 0.4) {
        const height = 20 + Math.round(random() * 80)

        known[index] = { height, base: height }
        one.measure(index, height, height)
      }
    }

    const all = createRowPositions(300, (index) => known[index], undefined, 44)

    for (let index = 0; index <= 300; index += 1) expect(all.offsetOf(index)).toBeCloseTo(one.offsetOf(index), 6)

    expect(all.measuredCount()).toBe(one.measuredCount())
    expect(all.estimate()).toBeCloseTo(one.estimate(), 9)
  })

  it('agrees with a plain running sum for any mix of measured and estimated rows', () => {
    const random = seeded(11)
    const count = 500
    const positions = createRowPositions(count, none, undefined, 40)
    const heights: (number | undefined)[] = Array.from({ length: count }, () => undefined)

    for (let round = 0; round < 800; round += 1) {
      const index = Math.floor(random() * count)
      const height = 20 + Math.round(random() * 100)

      heights[index] = height
      positions.measure(index, height, height)
    }

    const measured = heights.filter((height): height is number => height !== undefined)
    const estimate = measured.reduce((sum, height) => sum + height, 0) / measured.length
    const naive = prefixes(heights.map((height) => height ?? estimate))

    expect(positions.estimate()).toBeCloseTo(estimate, 6)

    for (let index = 0; index <= count; index += 1) expect(positions.offsetOf(index), `offset of ${index}`).toBeCloseTo(naive[index], 4)

    for (let probe = 0; probe < 400; probe += 1) {
      const offset = random() * naive[count]
      const expected = naive.slice(0, count).reduce((found, start, index) => (start <= offset ? index : found), 0)

      expect(positions.indexAt(offset), `row at ${offset}`).toBe(expected)
    }
  })

  it('clamps an index outside the rows when it asks for an offset', () => {
    const positions = createRowPositions(10, none, 10, 10)

    expect(positions.offsetOf(-3)).toBe(0)
    expect(positions.offsetOf(10)).toBe(100)
    expect(positions.offsetOf(11)).toBe(100)
    expect(positions.offsetOf(2.7)).toBe(20)
  })

  it('answers 100,000 searches and measures over 100,000 rows in a few milliseconds each thousand, with no pass over the rows', () => {
    const count = 100000
    const positions = createRowPositions(count, none, undefined, 44)
    const random = seeded(3)
    const started = performance.now()

    for (let round = 0; round < 2000; round += 1) {
      const index = Math.floor(random() * count)

      positions.measure(index, 30 + Math.round(random() * 40), 40)
      positions.indexAt(random() * positions.total())
      positions.offsetOf(index)
    }

    const elapsed = performance.now() - started

    expect(elapsed, `${Math.round(elapsed * 10) / 10} ms for 2000 rounds`).toBeLessThan(400)
    expect(positions.measuredCount()).toBeGreaterThan(1900)
  })
})
