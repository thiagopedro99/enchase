import type { RowPositions } from './rowPositions.ts'
import type { Band, Clip, ScrollAlign, WindowRange } from './types.ts'

export const initialWindow = (count: number, size: number): WindowRange => ({ start: 0, end: Math.min(count, size) })

export const sameWindow = (first: WindowRange, second: WindowRange) => first.start === second.start && first.end === second.end

export const clampWindow = (range: WindowRange, count: number): WindowRange => {
  const start = Math.min(Math.max(range.start, 0), count)

  return { start, end: Math.min(Math.max(range.end, start), count) }
}

export const bandOf = (bodyTop: number, clips: Clip[], total: number): Band => {
  const low = Math.max(...clips.map((clip) => clip.top))
  const high = Math.min(...clips.map((clip) => clip.bottom))
  const clamp = (value: number) => Math.min(Math.max(value, 0), total)

  if (high < low) {
    const edge = clamp(low - bodyTop)

    return { top: edge, bottom: edge }
  }

  return { top: clamp(low - bodyTop), bottom: clamp(high - bodyTop) }
}

export const windowFor = (positions: RowPositions, band: Band, overscan: number): WindowRange => {
  if (positions.count === 0) return { start: 0, end: 0 }

  const first = positions.indexAt(band.top)
  const last = positions.indexAt(band.bottom)

  return { start: Math.max(0, first - overscan), end: Math.min(positions.count, last + 1 + overscan) }
}

export const coversBand = (range: WindowRange, positions: RowPositions, band: Band, overscan: number) => {
  if (positions.count === 0) return range.start === 0 && range.end === 0

  const margin = Math.ceil(overscan / 2)

  return range.start <= Math.max(0, positions.indexAt(band.top) - margin) && range.end >= Math.min(positions.count, positions.indexAt(band.bottom) + 1 + margin)
}

export const alignedShift = (align: ScrollAlign, rowTop: number, rowHeight: number, visibleTop: number, visibleHeight: number) => {
  const rowBottom = rowTop + rowHeight
  const visibleBottom = visibleTop + visibleHeight

  if (align === 'start') return rowTop - visibleTop
  if (align === 'end') return rowBottom - visibleBottom
  if (align === 'center') return rowTop + rowHeight / 2 - (visibleTop + visibleHeight / 2)
  if (rowTop < visibleTop) return rowTop - visibleTop
  if (rowBottom > visibleBottom) return Math.min(rowTop - visibleTop, rowBottom - visibleBottom)

  return 0
}
