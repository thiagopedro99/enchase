import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { useState } from 'react'
import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Table } from '@components/common/Table/index.tsx'
import { useTableColumnResize } from '@components/common/TableColumnResize/useTableColumnResize.tsx'

import type { TableColumnWidths, TableResizeColumn, UseTableColumnResizeOptions } from '@components/common/TableColumnResize/types.ts'

type Order = { id: string; customer: string; total: number }

const orders: Order[] = [
  { id: '#1001', customer: 'Ana', total: 120.5 },
  { id: '#1002', customer: 'Bruno', total: 80 }
]

const columns: TableResizeColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true },
  { key: 'customer', header: 'Cliente' },
  { key: 'total', header: 'Total', align: 'end', sortable: true, cell: (row) => `R$ ${row.total.toFixed(2)}` }
]

type Options = Partial<Omit<UseTableColumnResizeOptions<Order>, 'columns'>> & { tableColumns?: TableResizeColumn<Order>[] }

let latest: { widths: TableColumnWidths; reset: (key?: string) => void; props: object } = { widths: {}, reset: () => undefined, props: {} }

const Resizable = ({ tableColumns = columns, ...options }: Options) => {
  const resize = useTableColumnResize({ columns: tableColumns, ...options })

  latest = { widths: resize.widths, reset: resize.reset, props: resize.tableProps }

  return <Table caption="Pedidos" {...resize.tableProps} columns={resize.columns} rows={orders} />
}

const Controlled = ({ onWidthsChange }: { onWidthsChange: (widths: TableColumnWidths) => void }) => {
  const [widths, setWidths] = useState<TableColumnWidths>({ customer: 150 })

  return (
    <Resizable
      widths={widths}
      onWidthsChange={(next) => {
        onWidthsChange(next)
        setWidths(next)
      }}
    />
  )
}

const handle = (name: string) => screen.getByRole('separator', { name: new RegExp(`${name}$`) })

const headerCells = () => [...document.querySelectorAll<HTMLElement>('thead th')]

afterEach(() => {
  vi.restoreAllMocks()
  latest = { widths: {}, reset: () => undefined, props: {} }
})

describe('useTableColumnResize state', () => {
  it('starts from defaultWidths, keeps the state by itself and says what it holds in widths', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    expect(latest.widths).toEqual({ customer: 200 })

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight' })

    expect(latest.widths).toEqual({ customer: 216 })
    expect(headerCells()[1].style.inlineSize).toBe('216px')
  })

  it('shows what the app passes in widths and only reports a change, in the controlled mode', () => {
    const onWidthsChange = vi.fn()

    renderWithProviders(<Resizable widths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight' })

    expect(onWidthsChange).toHaveBeenCalledWith({ customer: 216 })
    expect(headerCells()[1].style.inlineSize).toBe('200px')
    expect(latest.widths).toEqual({ customer: 200 })
  })

  it('follows the app through a controlled state', () => {
    const onWidthsChange = vi.fn()

    renderWithProviders(<Controlled onWidthsChange={onWidthsChange} />)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowLeft', shiftKey: true })

    expect(onWidthsChange).toHaveBeenCalledWith({ customer: 86 })
    expect(headerCells()[1].style.inlineSize).toBe('86px')
  })

  it('shows the widths of the state as they are, because the limits are for what the user does', () => {
    renderWithProviders(<Resizable widths={{ id: 10, customer: 900 }} maxWidth={400} />)

    expect(headerCells()[0].style.inlineSize).toBe('10px')
    expect(headerCells()[1].style.inlineSize).toBe('900px')
    expect(latest.widths).toEqual({ id: 10, customer: 900 })
  })

  it('says fixed only when every column has a width, and puts a floor under a column that cannot be resized', () => {
    const { unmount } = renderWithProviders(<Resizable defaultWidths={{ id: 100 }} tableColumns={columns.map((column) => (column.key === 'total' ? { ...column, resizable: false } : column))} />)

    expect(latest.props).toEqual({ 'data-column-resize': 'auto' })
    expect(document.querySelectorAll('[data-slot="table-resize-floor"]')).toHaveLength(0)

    unmount()
    renderWithProviders(<Resizable widths={{ id: 100, customer: 200, total: 90 }} tableColumns={columns.map((column) => (column.key === 'total' ? { ...column, resizable: false } : column))} />)

    expect(latest.props).toEqual({ 'data-column-resize': 'fixed' })
    expect(document.querySelectorAll('[data-slot="table-resize-floor"]')).toHaveLength(1)
    expect(headerCells()[2].style.minInlineSize).toBe('90px')
  })

  it('goes back to automatic with reset(key) and reset(), and tells the app each time', () => {
    const onWidthsChange = vi.fn()

    renderWithProviders(<Resizable defaultWidths={{ id: 100, customer: 200 }} onWidthsChange={onWidthsChange} />)

    act(() => latest.reset('customer'))

    expect(latest.widths).toEqual({ id: 100 })
    expect(onWidthsChange).toHaveBeenLastCalledWith({ id: 100 })

    act(() => latest.reset('customer'))

    expect(onWidthsChange).toHaveBeenCalledTimes(1)

    act(() => latest.reset())

    expect(latest.widths).toEqual({})
    expect(onWidthsChange).toHaveBeenLastCalledWith({})
    expect(headerCells().map((cell) => cell.style.inlineSize)).toEqual(['', '', ''])
  })
})

