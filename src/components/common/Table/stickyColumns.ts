import type { CSSProperties } from 'react'
import type { TableColumn } from './types.ts'

export type StickySide = 'start' | 'end'

export interface StickyCell {
  side: StickySide
  index: number
  edge: boolean
}

const runLength = <Row>(columns: TableColumn<Row>[], side: StickySide) => {
  const stop = columns.findIndex((column) => column.sticky !== side)

  return stop === -1 ? columns.length : stop
}

export const stickyLayout = <Row>(columns: TableColumn<Row>[], leadingCount: number) => {
  const startLength = runLength(columns, 'start')
  const endLength = runLength([...columns].reverse(), 'end')
  const leading = startLength > 0

  return {
    any: startLength + endLength > 0,
    leading: (position: number): StickyCell | undefined => (leading ? { side: 'start', index: position, edge: false } : undefined),
    column: (position: number): StickyCell | undefined => {
      if (position < startLength) return { side: 'start', index: (leading ? leadingCount : 0) + position, edge: position === startLength - 1 }
      if (position >= columns.length - endLength) return { side: 'end', index: columns.length - 1 - position, edge: position === columns.length - endLength }

      return undefined
    }
  }
}

export const stickyProps = (cell: StickyCell | undefined, style?: CSSProperties) => ({
  'data-sticky': cell?.side,
  'data-sticky-edge': cell?.edge ? '' : undefined,
  style: cell ? ({ ...style, '--table-sticky-offset': `var(--table-sticky-${cell.side}-${cell.index})` } as CSSProperties) : style
})
