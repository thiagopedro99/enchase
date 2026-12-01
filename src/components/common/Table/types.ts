import type { HTMLAttributes, ReactNode } from 'react'

export type TableSortDirection = 'ascending' | 'descending'

export interface TableSort {
  key: string
  direction: TableSortDirection
}

export type TableRowKey = string | number

export interface TableColumn<Row> {
  key: string
  header: ReactNode
  headerExtra?: ReactNode | undefined
  cell?: ((row: Row, index: number) => ReactNode) | undefined
  align?: 'start' | 'center' | 'end' | undefined
  width?: string | undefined
  rowHeader?: boolean | undefined
  sortable?: boolean | undefined
  sticky?: 'start' | 'end' | undefined
}

export interface TableProps<Row> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: TableColumn<Row>[]
  rows: Row[]
  getRowKey?: ((row: Row, index: number) => string | number) | undefined
  caption?: string | undefined
  ariaLabel?: string | undefined
  empty?: ReactNode | undefined
  size?: 'sm' | 'md' | undefined
  striped?: boolean | undefined
  bordered?: boolean | undefined
  sort?: TableSort | undefined
  onSortChange?: ((sort: TableSort) => void) | undefined
  stickyHeader?: boolean | undefined
  loading?: boolean | undefined
  selectedKeys?: TableRowKey[] | undefined
  onSelectedKeysChange?: ((keys: TableRowKey[]) => void) | undefined
  renderExpandedRow?: ((row: Row, index: number) => ReactNode) | undefined
  expandedKeys?: TableRowKey[] | undefined
  defaultExpandedKeys?: TableRowKey[] | undefined
  onExpandedKeysChange?: ((keys: TableRowKey[]) => void) | undefined
  isRowExpandable?: ((row: Row, index: number) => boolean) | undefined
  rowCount?: number | undefined
  rowOffset?: number | undefined
  allRowKeys?: TableRowKey[] | undefined
}
