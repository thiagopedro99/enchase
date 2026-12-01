import { Fragment, forwardRef, useId, useMemo, useRef } from 'react'

import { defaultBordered, defaultLoadingRows, defaultRowOffset, defaultSize, defaultStickyHeader, defaultStriped } from './defaultData.ts'
import { ExpandToggle } from './subcomponentes/ExpandToggle/index.tsx'
import { SortIndicator } from './subcomponentes/SortIndicator/index.tsx'
import { DetailRow } from './subcomponentes/DetailRow/index.tsx'
import { rowKeysOf, rowSelection } from './rowSelection.ts'
import { stickyLayout, stickyProps } from './stickyColumns.ts'
import { useExpandedRows } from './useExpandedRows.ts'
import { useTableLayout } from './useTableLayout.ts'
import { VisuallyHidden } from '../VisuallyHidden/index.tsx'
import { Checkbox } from '../Checkbox/index.tsx'
import { Skeleton } from '../Skeleton/index.tsx'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import { useOverflow } from '@hooks/useOverflow.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'
import { classNames } from '@utils/classNames.ts'
import { mergeRefs } from '@utils/mergeRefs.ts'
import styles from './styles.module.css'

import type { ForwardedRef, ReactElement, ReactNode, RefAttributes } from 'react'
import type { TableColumn, TableProps } from './types.ts'

const textOf = <Row,>(row: Row, column: TableColumn<Row>) => {
  const value = (row as Record<string, unknown>)[column.key]

  return value === undefined || value === null ? '' : String(value)
}

export const Table = forwardRef(function Table<Row>(
  { columns, rows, getRowKey, caption, ariaLabel, empty, size = defaultSize, striped = defaultStriped, bordered = defaultBordered, sort, onSortChange, stickyHeader = defaultStickyHeader, loading, selectedKeys, onSelectedKeysChange, renderExpandedRow, expandedKeys, defaultExpandedKeys, onExpandedKeysChange, isRowExpandable, rowCount, rowOffset = defaultRowOffset, allRowKeys, ...props }: TableProps<Row>,
  ref: ForwardedRef<HTMLDivElement>
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLTableElement>(null)
  const overflowing = useOverflow(containerRef)
  const { labels } = useUIConfig()
  const tableId = useId()
  const mergedRef = useMemo(() => mergeRefs(containerRef, ref), [ref])
  const name = ariaLabel ?? caption
  const busy = loading === true
  const keys = rowKeysOf(rows, getRowKey)
  const selection = selectedKeys === undefined ? undefined : rowSelection(allRowKeys ?? keys, selectedKeys)
  const expandable = renderExpandedRow !== undefined
  const expansion = useExpandedRows(expandedKeys, defaultExpandedKeys, onExpandedKeysChange)
  const leadingCount = (selection ? 1 : 0) + (expandable ? 1 : 0)
  const sticky = stickyLayout(columns, leadingCount)
  const labelColumn = selection || expandable ? columns.find((column) => column.rowHeader) : undefined
  const rowHeaderId = (index: number) => `${tableId}-row-${index}`
  const shifted = rowOffset % 2 === 1
  const stripe = (index: number) => ((expandable || shifted) && (rowOffset + index) % 2 === 1 ? '' : undefined)
  const counted = (value: number) => (rowCount === undefined ? undefined : value)

  useTableLayout(containerRef, tableRef, sticky.any, expandable, `${leadingCount}|${columns.map((column) => column.sticky ?? '-').join('')}`)

  const root = mergeProps(
    {
      ...slot('table'),
      className: styles.container,
      'data-size': size,
      'data-striped': striped ? '' : undefined,
      'data-bordered': bordered ? '' : undefined,
      'data-sticky-header': stickyHeader ? '' : undefined,
      'data-loading': busy ? '' : undefined,
      'data-expandable': expandable ? '' : undefined,
      'data-stripe-shifted': shifted ? '' : undefined,
      'data-sticky-columns': sticky.any ? '' : undefined,
      tabIndex: overflowing ? 0 : undefined,
      role: overflowing && name ? 'region' : undefined,
      'aria-label': overflowing && name ? name : undefined
    },
    props
  )

  const cell = (column: TableColumn<Row>, content: ReactNode, index: number, position: number) =>
    column.rowHeader ? (
      <th key={column.key} id={column === labelColumn ? rowHeaderId(index) : undefined} scope="row" className={styles.rowHeader} data-align={column.align} {...slot('table', 'row-header')} {...stickyProps(sticky.column(position))}>
        {content}
      </th>
    ) : (
      <td key={column.key} className={styles.cell} data-align={column.align} {...slot('table', 'cell')} {...stickyProps(sticky.column(position))}>
        {content}
      </td>
    )

  const leading = (kind: 'select' | 'expand', head: boolean, own: ReturnType<typeof slot>, content?: ReactNode) => {
    const Tag = head ? 'th' : 'td'

    return (
      <Tag scope={head ? 'col' : undefined} className={classNames(head ? styles.header : styles.cell, styles[kind])} {...own} {...stickyProps(sticky.leading(kind === 'select' || !selection ? 0 : 1))}>
        {content}
      </Tag>
    )
  }

  const header = (column: TableColumn<Row>, position: number) => {
    const direction = sort && sort.key === column.key ? sort.direction : undefined
    const extra = column.headerExtra
    const labelId = extra ? `${tableId}-h${position}` : undefined
    const name = column.sortable || extra ? <span id={labelId} className={styles.label} {...(column.sortable && slot('table', 'sort-label'))}>{column.header}</span> : column.header

    const label = column.sortable ? (
      <button type="button" className={styles.sort} onClick={() => onSortChange?.({ key: column.key, direction: direction === 'ascending' ? 'descending' : 'ascending' })} {...slot('table', 'sort')}>
        {name}
        <SortIndicator direction={direction} />
      </button>
    ) : (
      name
    )

    return (
      <th key={column.key} scope="col" className={styles.header} data-align={column.align} data-sortable={column.sortable ? '' : undefined} aria-sort={direction} aria-labelledby={labelId} {...stickyProps(sticky.column(position), column.width ? { inlineSize: column.width } : undefined)} {...slot('table', 'header')}>
        {extra ? (
          <div>
            {label}
            <span {...slot('table', 'header-extra')}>{extra}</span>
          </div>
        ) : (
          label
        )}
      </th>
    )
  }

  return (
    <div {...root} ref={mergedRef}>
      {loading !== undefined && <VisuallyHidden role="status">{busy ? labels.loading : null}</VisuallyHidden>}

      <table ref={tableRef} className={styles.table} aria-label={ariaLabel} aria-busy={busy || undefined} aria-rowcount={counted((rowCount ?? 0) + 1)} {...slot('table', 'element')}>
        {caption && (
          <caption className={styles.caption} {...slot('table', 'caption')}>
            {caption}
          </caption>
        )}

        <thead {...slot('table', 'head')}>
          <tr aria-rowindex={counted(1)}>
            {selection && leading('select', true, slot('table', 'select-header'), <Checkbox aria-label={labels.selectAllRows} checked={selection.all} indeterminate={selection.some} disabled={busy || rows.length === 0} onChange={() => onSelectedKeysChange?.(selection.withAllToggled())} />)}
            {expandable && leading('expand', true, slot('table', 'expand-header'), <VisuallyHidden>{labels.rowDetails}</VisuallyHidden>)}
            {columns.map(header)}
          </tr>
        </thead>

        <tbody {...slot('table', 'body')}>
          {busy
            ? Array.from({ length: rows.length > 0 ? rows.length : defaultLoadingRows }, (_, index) => (
                <tr key={`placeholder-${index}`} className={styles.row} data-placeholder="" data-stripe={stripe(index)} aria-hidden="true" {...slot('table', 'row')}>
                  {selection && leading('select', false, slot('table', 'select'))}
                  {expandable && leading('expand', false, slot('table', 'expand'))}
                  {columns.map((column, position) => (
                    <td key={column.key} className={styles.cell} data-align={column.align} {...slot('table', 'cell')} {...stickyProps(sticky.column(position))}>
                      <div className={styles.placeholder} {...slot('table', 'placeholder')}>
                        <Skeleton width="70%" />
                      </div>
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row, index) => {
                const canExpand = expandable && (isRowExpandable?.(row, index) ?? true)
                const open = canExpand && expansion.isOpen(keys[index])

                return (
                  <Fragment key={keys[index]}>
                    <tr className={styles.row} data-selected={selection?.isSelected(keys[index]) ? '' : undefined} data-expanded={open ? '' : undefined} data-stripe={stripe(index)} aria-rowindex={counted(rowOffset + index + 2)} {...slot('table', 'row')}>
                      {selection &&
                        leading(
                          'select',
                          false,
                          slot('table', 'select'),
                          <Checkbox
                            id={`${tableId}-select-${index}`}
                            aria-label={labels.selectRow}
                            aria-labelledby={labelColumn ? `${tableId}-select-${index} ${rowHeaderId(index)}` : undefined}
                            checked={selection.isSelected(keys[index])}
                            onChange={() => onSelectedKeysChange?.(selection.withRowToggled(keys[index]))}
                          />
                        )}
                      {expandable &&
                        leading(
                          'expand',
                          false,
                          slot('table', 'expand'),
                          canExpand && <ExpandToggle expanded={open} label={open ? labels.collapseRow : labels.expandRow} controls={open ? `${tableId}-detail-${index}` : undefined} labelledBy={labelColumn ? rowHeaderId(index) : undefined} onClick={() => expansion.toggle(keys[index])} />
                        )}
                      {columns.map((column, position) => cell(column, column.cell ? column.cell(row, index) : textOf(row, column), index, position))}
                    </tr>
                    {open && (
                      <DetailRow id={`${tableId}-detail-${index}`} aria-rowindex={counted(rowOffset + index + 2)} colSpan={leadingCount + columns.length}>
                        {renderExpandedRow?.(row, index)}
                      </DetailRow>
                    )}
                  </Fragment>
                )
              })}

          {!busy && rows.length === 0 && empty !== undefined && (
            <tr className={styles.row} {...slot('table', 'row')}>
              <td colSpan={Math.max(columns.length, 1) + leadingCount} className={styles.empty} {...slot('table', 'empty')}>
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}) as <Row>(props: TableProps<Row> & RefAttributes<HTMLDivElement>) => ReactElement

export default Table
