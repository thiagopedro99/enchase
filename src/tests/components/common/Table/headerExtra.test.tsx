import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { Table } from '@components/common/Table/index.tsx'

import type { ReactNode } from 'react'
import type { TableColumn } from '@components/common/Table/types.ts'

type Order = { id: string; customer: string; total: number }

const orders: Order[] = [
  { id: '#1001', customer: 'Ana', total: 120.5 },
  { id: '#1002', customer: 'Bruno', total: 80 },
  { id: '#1003', customer: 'Carla', total: 45.9 }
]

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true },
  { key: 'customer', header: 'Cliente' },
  { key: 'total', header: 'Total', align: 'end', cell: (row) => `R$ ${row.total.toFixed(2)}` }
]

const withExtra = (extra: ReactNode, patch: Partial<TableColumn<Order>> = {}): TableColumn<Order>[] => columns.map((column) => (column.key === 'customer' ? { ...column, headerExtra: extra, ...patch } : column))

const filter = <button type="button">Filtrar clientes</button>

describe('Table header extra', () => {
  it('puts the extra in a header-extra slot inside the header cell of its column, after the header', () => {
    renderWithProviders(<Table caption="Pedidos" columns={withExtra(filter)} rows={orders} />)

    const cell = screen.getByRole('columnheader', { name: 'Cliente' })
    const extra = cell.querySelector('[data-slot="table-header-extra"]')

    expect(extra).not.toBeNull()
    expect(extra).toContainElement(screen.getByRole('button', { name: 'Filtrar clientes' }))
    expect(cell.textContent).toBe('ClienteFiltrar clientes')
    expect(document.querySelectorAll('[data-slot="table-header-extra"]')).toHaveLength(1)
  })

  it('keeps the name of the column header as the header alone', () => {
    renderWithProviders(<Table caption="Pedidos" columns={withExtra(filter)} rows={orders} />)

    expect(screen.getByRole('columnheader', { name: 'Cliente' })).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: /Filtrar/ })).toBeNull()
  })

  it('keeps the name of a sortable header as the header alone, with the extra a sibling of the button', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()

    renderWithProviders(<Table caption="Pedidos" columns={withExtra(filter, { sortable: true })} rows={orders} sort={{ key: 'customer', direction: 'ascending' }} onSortChange={onSortChange} />)

    const cell = screen.getByRole('columnheader', { name: 'Cliente' })
    const sort = within(cell).getByRole('button', { name: 'Cliente' })
    const extra = cell.querySelector('[data-slot="table-header-extra"]') as HTMLElement

    expect(cell).toHaveAttribute('aria-sort', 'ascending')
    expect(sort).not.toContainElement(extra)
    expect(sort.parentElement).toBe(extra.parentElement)
    expect(sort.compareDocumentPosition(extra) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    await user.click(within(cell).getByRole('button', { name: 'Filtrar clientes' }))

    expect(onSortChange).not.toHaveBeenCalled()

    await user.click(sort)

    expect(onSortChange).toHaveBeenCalledWith({ key: 'customer', direction: 'descending' })
  })

  it('names the cell from a header that is a node, with and without sorting', () => {
    const node = (
      <>
        Total <small>(R$)</small>
      </>
    )

    const { rerender } = renderWithProviders(<Table caption="Pedidos" columns={withExtra(filter, { header: node })} rows={orders} />)

    expect(screen.getByRole('columnheader', { name: 'Total (R$)' })).toBeInTheDocument()

    rerender(<Table caption="Pedidos" columns={withExtra(filter, { header: node, sortable: true })} rows={orders} />)

    expect(screen.getByRole('columnheader', { name: 'Total (R$)' })).toBeInTheDocument()
  })

  it('points aria-labelledby at an element that holds the header and not the extra', () => {
    renderWithProviders(<Table caption="Pedidos" columns={withExtra(filter)} rows={orders} />)

    const cell = screen.getByRole('columnheader', { name: 'Cliente' })
    const label = document.getElementById(cell.getAttribute('aria-labelledby') ?? '')

    expect(label?.textContent).toBe('Cliente')
    expect(cell).toContainElement(label)
  })

  it('gives a different label id to each header with an extra', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns.map((column) => ({ ...column, headerExtra: <span>+</span> }))} rows={orders} />)

    const ids = screen.getAllByRole('columnheader').map((cell) => cell.getAttribute('aria-labelledby'))

    expect(new Set(ids).size).toBe(3)
    expect(ids.every((id) => id && document.getElementById(id))).toBe(true)
  })

  it('does not add the slot, the wrapper or aria-labelledby to a header without an extra', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns.map((column) => ({ ...column, sortable: column.key === 'customer', headerExtra: null }))} rows={orders} />)

    expect(document.querySelector('[data-slot="table-header-extra"]')).toBeNull()
    expect(document.querySelector('thead [aria-labelledby]')).toBeNull()
    expect(document.querySelector('thead th:not([data-sortable])')?.children).toHaveLength(0)
  })

  it('works with sticky columns, a sticky header, borders, sorting and the end alignment', () => {
    renderWithProviders(
      <Table
        caption="Pedidos"
        columns={columns.map((column, index) => ({ ...column, sortable: true, sticky: index === 0 ? 'start' : undefined, headerExtra: <span>{column.key}</span> }))}
        rows={orders}
        stickyHeader
        bordered
      />
    )

    expect(document.querySelectorAll('thead [data-slot="table-header-extra"]')).toHaveLength(3)
    expect(screen.getByRole('columnheader', { name: 'Pedido' })).toHaveAttribute('data-sticky', 'start')
    expect(screen.getByRole('columnheader', { name: 'Total' })).toHaveAttribute('data-align', 'end')
  })

  it('has no axe violations with the extra, sorted or not, in every alignment', async () => {
    const { container } = renderWithProviders(
      <Table
        caption="Pedidos"
        columns={columns.map((column) => ({ ...column, sortable: column.key !== 'id', headerExtra: <button type="button">{`Filtrar ${column.key}`}</button> }))}
        rows={orders}
        sort={{ key: 'customer', direction: 'descending' }}
      />
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
