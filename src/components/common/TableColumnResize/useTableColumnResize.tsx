import { useCallback, useMemo } from 'react'

import { withWidth, withWidths, withoutWidth } from './columnWidths.ts'
import { TableColumnFloor, TableResizeHandle } from './subcomponentes/TableResizeHandle/index.tsx'
import { tableColumnResizeLabelsFor } from './locales.ts'
import { useControllableState } from '@hooks/useControllableState.ts'
import { defaultMinWidth } from './defaultData.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'

import type { TableColumn } from '../Table/types.ts'
import type { TableColumnWidths, TableResizeColumn, UseTableColumnResizeOptions, UseTableColumnResizeReturn } from './types.ts'

export const useTableColumnResize = <Row,>({ columns, widths, defaultWidths, onWidthsChange, minWidth = defaultMinWidth, maxWidth, labels: labelOverrides }: UseTableColumnResizeOptions<Row>): UseTableColumnResizeReturn<Row> => {
  const { experimental } = useUIConfig()
  const labels = useMemo(() => tableColumnResizeLabelsFor(experimental?.tableColumnResize, labelOverrides), [experimental?.tableColumnResize, labelOverrides])
  const [current, setCurrent] = useControllableState<TableColumnWidths>(widths, defaultWidths ?? {}, onWidthsChange)
  const keys = columns.map((column) => column.key)

  const commit = (key: string, width: number, row?: number[]) =>
    setCurrent((previous) => (row ? withWidths(previous, Object.fromEntries(keys.map((name, index) => [name, row[row.length - keys.length + index]]))) : withWidth(previous, key, width)))

  const reset = useCallback((key?: string) => setCurrent((previous) => withoutWidth(previous, key)), [setCurrent])

  const partial = columns.some((column) => current[column.key] === undefined && column.width === undefined)

  const resized = columns.map(({ resizable, minWidth: columnMin, maxWidth: columnMax, ...column }: TableResizeColumn<Row>): TableColumn<Row> => {
    const bounds = { min: columnMin ?? minWidth, max: columnMax ?? maxWidth }
    const stored = current[column.key]
    const width = stored === undefined ? undefined : Math.round(stored)

    const handle =
      resizable === false ? (
        width === undefined ? undefined : (
          <TableColumnFloor width={width} />
        )
      ) : (
        <TableResizeHandle width={width} bounds={bounds} labels={labels} freeze={partial} onCommit={(next, row) => commit(column.key, next, row)} onReset={() => reset(column.key)} />
      )

    return {
      ...column,
      width: width === undefined ? column.width : `${width}px`,
      headerExtra: handle && column.headerExtra ? (
        <>
          {column.headerExtra}
          {handle}
        </>
      ) : (handle ?? column.headerExtra)
    }
  })

  const tableProps = { 'data-column-resize': partial ? 'auto' : 'fixed' } as const

  return { columns: resized, tableProps, widths: current, reset }
}
