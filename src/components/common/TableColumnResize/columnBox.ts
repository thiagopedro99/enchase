import { clampWidth } from './columnWidths.ts'
import { minSlope, tolerance } from './defaultData.ts'

import type { WidthBounds } from './types.ts'

export interface SavedWidth {
  inlineSize: string
  minInlineSize: string
}

export interface Session {
  cell: HTMLElement
  row: HTMLElement[]
  widths: number[]
  saved: SavedWidth[]
  frozen: boolean
  table: HTMLElement | null
  tableSaved: SavedWidth | undefined
  root: HTMLElement | null
}

export interface Outcome {
  final: number
  row: number[] | undefined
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

export const open = (cell: HTMLElement, freeze: boolean): Session => {
  const all = freeze ? ([...(cell.parentElement?.children ?? [])] as HTMLElement[]) : [cell]
  const measured = all.map((item) => item.getBoundingClientRect().width)
  const frozen = freeze && measured.every((width) => width > 0)
  const row = frozen ? all : [cell]
  const widths = frozen ? measured : [measured[all.indexOf(cell)]]
  const table = frozen ? cell.closest<HTMLElement>('table') : null
  const frame = frozen ? cell.closest<HTMLElement>('[data-slot="table"]') : null
  const session = { cell, row, widths, saved: row.map(save), frozen, table, tableSaved: table ? save(table) : undefined, root: frame }

  frame?.setAttribute('data-freezing', '')

  if (table) {
    row.forEach((item, index) => write(item, widths[index]))
    table.style.inlineSize = 'auto'
    table.style.minInlineSize = '0px'
  }

  return session
}

const isLeading = (item: HTMLElement) => item.dataset.slot !== 'table-header'

export const leadingOf = (cell: HTMLElement) => ([...(cell.parentElement?.children ?? [])] as HTMLElement[]).filter(isLeading)

export const close = ({ row, saved, table, tableSaved, root }: Session, keepLeading = false) => {
  root?.removeAttribute('data-freezing')

  row.forEach((item, index) => {
    if (!(keepLeading && isLeading(item))) restore(item, saved[index])
  })

  if (table && tableSaved) restore(table, tableSaved)
}

export const outcome = (session: Session, requested: number, bounds: WidthBounds): Outcome => {
  const final = widthOf(session.cell, requested, bounds)
  const row = session.frozen ? session.row.map((item, index) => (item === session.cell ? final : Math.round(session.widths[index]))) : undefined

  close(session, true)

  return { final, row }
}
