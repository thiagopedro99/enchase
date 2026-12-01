import type { CSSProperties, Ref } from 'react'
import type { TableRowKey } from '../Table/types.ts'

export type ScrollAlign = 'start' | 'center' | 'end' | 'nearest'

export interface WindowRange {
  start: number
  end: number
}

export interface Band {
  top: number
  bottom: number
}

export interface Clip {
  top: number
  bottom: number
}

export interface ScrollToIndexOptions {
  align?: ScrollAlign | undefined
}

export interface UseTableVirtualRowsOptions<Row> {
  rows: Row[]
  getRowKey: (row: Row, index: number) => TableRowKey
  estimatedRowHeight?: number | undefined
  overscan?: number | undefined
  enabled?: boolean | undefined
  ref?: Ref<HTMLDivElement> | undefined
  style?: CSSProperties | undefined
  className?: string | undefined
}

export interface TableVirtualRowsProps<Row> {
  rows: Row[]
  getRowKey: (row: Row, index: number) => TableRowKey
  rowCount: number | undefined
  rowOffset: number
  allRowKeys: TableRowKey[] | undefined
  ref: Ref<HTMLDivElement> | undefined
  style: CSSProperties | undefined
  className: string | undefined
  'data-virtual-rows': '' | undefined
  'data-virtual-end': '' | undefined
}

export interface UseTableVirtualRowsReturn<Row> {
  tableProps: TableVirtualRowsProps<Row>
  range: WindowRange
  scrollToIndex: (index: number, options?: ScrollToIndexOptions) => void
}

export interface RowElements {
  row: Element
  detail: Element | undefined
}
