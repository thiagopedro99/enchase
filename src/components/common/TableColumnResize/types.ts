import type { TableColumn } from '../Table/types.ts'
import type { TableColumnResizeLabels } from './locales.ts'

export type TableColumnWidths = Record<string, number>

export interface TableResizeColumn<Row> extends TableColumn<Row> {
  resizable?: boolean | undefined
  minWidth?: number | undefined
  maxWidth?: number | undefined
}

export interface TableColumnResizeProps {
  'data-column-resize': 'auto' | 'fixed'
}

export interface UseTableColumnResizeOptions<Row> {
  columns: TableResizeColumn<Row>[]
  widths?: TableColumnWidths | undefined
  defaultWidths?: TableColumnWidths | undefined
  onWidthsChange?: ((widths: TableColumnWidths) => void) | undefined
  minWidth?: number | undefined
  maxWidth?: number | undefined
  labels?: Partial<TableColumnResizeLabels> | undefined
}

export interface UseTableColumnResizeReturn<Row> {
  columns: TableColumn<Row>[]
  tableProps: TableColumnResizeProps
  widths: TableColumnWidths
  reset: (key?: string) => void
}

export interface WidthBounds {
  min: number
  max: number | undefined
}
