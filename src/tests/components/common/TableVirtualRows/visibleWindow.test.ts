import { describe, expect, it } from 'vitest'

import { createRowPositions } from '@components/common/TableVirtualRows/rowPositions.ts'
import { alignedShift, bandOf, clampWindow, coversBand, initialWindow, sameWindow, windowFor } from '@components/common/TableVirtualRows/visibleWindow.ts'

const uniform = (count: number, height = 40) => createRowPositions(count, () => ({ height, base: height }), undefined, height)

describe('initialWindow', () => {
  it('starts at the first row with a fixed size, or with all the rows when there are fewer', () => {
    expect(initialWindow(10000, 24)).toEqual({ start: 0, end: 24 })
    expect(initialWindow(10, 24)).toEqual({ start: 0, end: 10 })
    expect(initialWindow(0, 24)).toEqual({ start: 0, end: 0 })
  })
})

describe('clampWindow and sameWindow', () => {
  it('keeps a window inside the rows that exist', () => {
    expect(clampWindow({ start: 5, end: 30 }, 20)).toEqual({ start: 5, end: 20 })
    expect(clampWindow({ start: 50, end: 80 }, 20)).toEqual({ start: 20, end: 20 })
    expect(clampWindow({ start: -3, end: 4 }, 20)).toEqual({ start: 0, end: 4 })
    expect(clampWindow({ start: 8, end: 3 }, 20)).toEqual({ start: 8, end: 8 })
  })

  it('compares windows by their two ends', () => {
    expect(sameWindow({ start: 1, end: 5 }, { start: 1, end: 5 })).toBe(true)
    expect(sameWindow({ start: 1, end: 5 }, { start: 1, end: 6 })).toBe(false)
  })
})

describe('bandOf', () => {
  it('is the part of the body that is inside every box that clips it, in the coordinates of the body', () => {
    expect(bandOf(100, [{ top: 0, bottom: 800 }, { top: 150, bottom: 600 }], 5000)).toEqual({ top: 50, bottom: 500 })
  })

  it('starts at the first row when the body begins below the clip', () => {
    expect(bandOf(300, [{ top: 0, bottom: 800 }], 5000)).toEqual({ top: 0, bottom: 500 })
  })

  it('stops at the end of the body when the body ends above the bottom of the clip', () => {
    expect(bandOf(-4800, [{ top: 0, bottom: 800 }], 5000)).toEqual({ top: 4800, bottom: 5000 })
  })

  it('is an empty band at the nearest end when the body is out of sight, above or below', () => {
    expect(bandOf(900, [{ top: 0, bottom: 800 }], 5000)).toEqual({ top: 0, bottom: 0 })
    expect(bandOf(-6000, [{ top: 0, bottom: 800 }], 5000)).toEqual({ top: 5000, bottom: 5000 })
  })

  it('is empty when two clips do not meet', () => {
    const band = bandOf(0, [{ top: 0, bottom: 100 }, { top: 300, bottom: 400 }], 5000)

    expect(band.bottom - band.top).toBe(0)
  })
})

describe('windowFor and coversBand', () => {
  it('takes the rows in the band and the overscan on each side', () => {
    expect(windowFor(uniform(1000), { top: 4000, bottom: 4400 }, 10)).toEqual({ start: 90, end: 121 })
  })

  it('stops at the first and at the last row', () => {
    expect(windowFor(uniform(1000), { top: 0, bottom: 400 }, 10)).toEqual({ start: 0, end: 21 })
    expect(windowFor(uniform(1000), { top: 39600, bottom: 40000 }, 10)).toEqual({ start: 980, end: 1000 })
  })

  it('has an empty window for no rows', () => {
    expect(windowFor(uniform(0), { top: 0, bottom: 0 }, 10)).toEqual({ start: 0, end: 0 })
    expect(coversBand({ start: 0, end: 0 }, uniform(0), { top: 0, bottom: 0 }, 10)).toBe(true)
    expect(coversBand({ start: 0, end: 5 }, uniform(0), { top: 0, bottom: 0 }, 10)).toBe(false)
  })

  it('covers the band while half of the overscan is left on each side, and not after', () => {
    const positions = uniform(1000)
    const range = windowFor(positions, { top: 4000, bottom: 4400 }, 10)

    expect(coversBand(range, positions, { top: 4000, bottom: 4400 }, 10)).toBe(true)
    expect(coversBand(range, positions, { top: 3800, bottom: 4200 }, 10)).toBe(true)
    expect(coversBand(range, positions, { top: 3790, bottom: 4190 }, 10)).toBe(false)
    expect(coversBand(range, positions, { top: 4200, bottom: 4600 }, 10)).toBe(true)
    expect(coversBand(range, positions, { top: 4240, bottom: 4640 }, 10)).toBe(false)
  })

  it('covers a band at the ends of the list when the window reaches the end', () => {
    const positions = uniform(1000)

    expect(coversBand({ start: 0, end: 21 }, positions, { top: 0, bottom: 400 }, 10)).toBe(true)
    expect(coversBand({ start: 980, end: 1000 }, positions, { top: 39600, bottom: 40000 }, 10)).toBe(true)
  })
})

describe('alignedShift', () => {
  it('moves the row to the start, the center or the end of the visible area', () => {
    expect(alignedShift('start', 500, 40, 100, 400)).toBe(400)
    expect(alignedShift('end', 500, 40, 100, 400)).toBe(40)
    expect(alignedShift('center', 500, 40, 100, 400)).toBe(220)
  })

  it('does not move a row that is in view for nearest, and brings the nearest edge otherwise', () => {
    expect(alignedShift('nearest', 200, 40, 100, 400)).toBe(0)
    expect(alignedShift('nearest', 60, 40, 100, 400)).toBe(-40)
    expect(alignedShift('nearest', 600, 40, 100, 400)).toBe(140)
  })

  it('shows the start of a row that is taller than the visible area for nearest', () => {
    expect(alignedShift('nearest', 600, 800, 100, 400)).toBe(500)
  })
})
