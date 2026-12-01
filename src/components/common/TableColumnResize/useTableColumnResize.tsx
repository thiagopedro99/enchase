import { useCallback, useMemo } from 'react'

import { clampWidth, withWidth, withoutWidth } from './columnWidths.ts'
import { TableResizeHandle } from './subcomponentes/TableResizeHandle/index.tsx'
import { tableColumnResizeLabelsFor } from './locales.ts'
import { useControllableState } from '@hooks/useControllableState.ts'
import { defaultMinWidth } from './defaultData.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'

import type { TableColumn } from '../Table/types.ts'
import type { TableColumnWidths, TableResizeColumn, UseTableColumnResizeOptions, UseTableColumnResizeReturn } from './types.ts'

export const useTableColumnResize = <Row,>({ columns, widths, defaultWidths, onWidthsChange, minWidth = defaultMinWidth, maxWidth, labels: labelOverrides }: UseTableColumnResizeOptions<Row>): UseTableColumnResizeReturn<Row> => {
  const { locale } = useUIConfig()
  const labels = useMemo(() => tableColumnResizeLabelsFor(locale, labelOverrides), [locale, labelOverrides])
  const [current, setCurrent] = useControllableState<TableColumnWidths>(widths, defaultWidths ?? {}, onWidthsChange)
  const commit = useCallback((key: string, width: number) => setCurrent((previous) => withWidth(previous, key, width)), [setCurrent])
  const reset = useCallback((key?: string) => setCurrent((previous) => withoutWidth(previous, key)), [setCurrent])

  const resized = columns.map(({ resizable, minWidth: columnMin, maxWidth: columnMax, ...column }: TableResizeColumn<Row>): TableColumn<Row> => {
    const bounds = { min: columnMin ?? minWidth, max: columnMax ?? maxWidth }
    const stored = current[column.key]
    const width = stored === undefined ? undefined : clampWidth(Math.round(stored), bounds)

    const handle =
      resizable === false ? undefined : (
        <TableResizeHandle width={width} bounds={bounds} labels={labels} onCommit={(next) => commit(column.key, next)} onReset={() => reset(column.key)} />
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

  const tableProps = { 'data-column-resize': resized.every((column) => column.width !== undefined) ? 'fixed' : 'auto' } as const

  return { columns: resized, tableProps, widths: current, reset }
}
