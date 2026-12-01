import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { defaultAlign, defaultEnabled, defaultOverscan, initialRowCount, initialRowHeight } from './defaultData.ts'
import { clampWindow, initialWindow } from './visibleWindow.ts'
import { createVirtualEngine, pixels } from './virtualEngine.ts'
import { createRowPositions } from './rowPositions.ts'
import { classNames } from '@utils/classNames.ts'
import { mergeRefs } from '@utils/mergeRefs.ts'
import styles from './styles.module.css'

import type { CSSProperties } from 'react'
import type { TableRowKey } from '../Table/types.ts'
import type { MeasuredRow } from './rowPositions.ts'
import type { EngineModel } from './virtualEngine.ts'
import type { ScrollToIndexOptions, UseTableVirtualRowsOptions, UseTableVirtualRowsReturn } from './types.ts'

export const useTableVirtualRows = <Row,>({ rows, getRowKey, estimatedRowHeight, overscan = defaultOverscan, enabled = defaultEnabled, ref, style, className }: UseTableVirtualRowsOptions<Row>): UseTableVirtualRowsReturn<Row> => {
  const [requested, setRange] = useState(() => initialWindow(rows.length, initialRowCount))
  const [engine] = useState(() => createVirtualEngine(setRange))
  const rootRef = useRef<HTMLDivElement | null>(null)
  const modelRef = useRef<EngineModel | undefined>(undefined)
  const keyOf = useRef(getRowKey)
  keyOf.current = getRowKey

  const keys = useMemo(() => (enabled ? rows.map((row, index) => keyOf.current(row, index)) : []), [rows, enabled])

  const model = useMemo(() => {
    const previous = modelRef.current?.known
    const known = new Map<TableRowKey, MeasuredRow>()

    if (previous) for (const key of keys) if (previous.has(key)) known.set(key, previous.get(key) as MeasuredRow)

    const next = { positions: createRowPositions(keys.length, (index) => known.get(keys[index]), estimatedRowHeight, initialRowHeight), keys, known }

    modelRef.current = next

    return next
  }, [keys, estimatedRowHeight])

  const range = enabled ? clampWindow(requested, rows.length) : { start: 0, end: rows.length }
  const windowRows = useMemo(() => (enabled ? rows.slice(range.start, range.end) : rows), [rows, enabled, range.start, range.end])
  const windowKey = useCallback((_row: Row, index: number) => keys[range.start + index], [keys, range.start])

  const setRoot = useMemo(() => mergeRefs<HTMLDivElement>(rootRef, ref), [ref])

  useLayoutEffect(() => {
    engine.sync({ root: rootRef.current, enabled, model, range, overscan })
  })

  useLayoutEffect(() => () => engine.destroy(), [engine])

  const scrollToIndex = useCallback((index: number, options?: ScrollToIndexOptions) => engine.scrollToIndex(index, options?.align ?? defaultAlign), [engine])

  const virtualStyle = enabled ? ({ ...style, '--table-virtual-before': pixels(model.positions.offsetOf(range.start)), '--table-virtual-after': pixels(model.positions.total() - model.positions.offsetOf(range.end)) } as CSSProperties) : style

  return {
    tableProps: {
      rows: windowRows,
      getRowKey: enabled ? windowKey : getRowKey,
      rowCount: enabled ? rows.length : undefined,
      rowOffset: enabled ? range.start : 0,
      allRowKeys: enabled ? keys : undefined,
      ref: enabled ? setRoot : ref,
      style: virtualStyle,
      className: enabled ? classNames(styles.virtual, className) : className,
      'data-virtual-rows': enabled ? '' : undefined,
      'data-virtual-end': enabled && range.end >= rows.length ? '' : undefined
    },
    range,
    scrollToIndex
  }
}
