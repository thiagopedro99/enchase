import { clampWidth } from './columnWidths.ts'
import { minSlope, tolerance } from './defaultData.ts'

import type { WidthBounds } from './types.ts'

export interface SavedWidth {
  inlineSize: string
  minInlineSize: string
}

export const cellOf = (handle: Element) => handle.closest<HTMLElement>('th')

export const rootOf = (handle: Element) => handle.closest<HTMLElement>('[data-slot="table"]')

export const isRtl = (cell: Element) => getComputedStyle(cell).direction === 'rtl'

export const growsRightOf = (cell: HTMLElement) => isRtl(cell) === (cell.dataset.sticky === 'end')

export const save = (cell: HTMLElement): SavedWidth => ({ inlineSize: cell.style.inlineSize, minInlineSize: cell.style.minInlineSize })

export const restore = (cell: HTMLElement, saved: SavedWidth) => {
  cell.style.inlineSize = saved.inlineSize
  cell.style.minInlineSize = saved.minInlineSize
}

export const write = (cell: HTMLElement, width: number) => {
  cell.style.inlineSize = `${width}px`
  cell.style.minInlineSize = `${width}px`
}

export const settle = (cell: HTMLElement, border: number, bounds: WidthBounds, growsRight: boolean) => {
  const edge = (width: number) => {
    write(cell, width)

    const box = cell.getBoundingClientRect()

    return growsRight ? box.right : -box.left
  }

  const wanted = growsRight ? border : -border
  const box = cell.getBoundingClientRect()
  const first = clampWidth(growsRight ? border - box.left : box.right - border, bounds)
  const firstEdge = edge(first)
  const miss = wanted - firstEdge

  if (Math.abs(miss) <= tolerance) return first

  const second = clampWidth(first + miss, bounds)

  if (second === first) return first

  const secondEdge = edge(second)
  const slope = (secondEdge - firstEdge) / (second - first)

  if (slope < minSlope) return second

  const third = clampWidth(second + (wanted - secondEdge) / slope, bounds)

  if (third !== second) edge(third)

  return third
}

export const widthOf = (cell: HTMLElement, requested: number, bounds: WidthBounds) => {
  const real = cell.getBoundingClientRect().width

  return clampWidth(Math.round(real > 0 ? real : requested), bounds)
}
