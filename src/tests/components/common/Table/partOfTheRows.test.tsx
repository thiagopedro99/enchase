import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { Table } from '@components/common/Table/index.tsx'
import { byId, columns, orders } from './defaultData.tsx'

import type { ReactNode } from 'react'
import type { Order } from './defaultData.tsx'

const detail = (row: Order) => <p>{`Detalhe de ${row.customer}`}</p>
const rowsOf = () => [...document.querySelectorAll('tbody tr[data-slot="table-row"]')]
const indexesOf = () => rowsOf().map((row) => row.getAttribute('aria-rowindex'))
const root = () => document.querySelector('[data-slot="table"]') as HTMLElement
const table = () => screen.getByRole('table')
const stripes = () => rowsOf().map((row) => row.hasAttribute('data-stripe'))
const all = () => screen.getByRole('checkbox', { name: 'Selecionar todas as linhas' })

const keysOf = (count: number) => Array.from({ length: count }, (_, index) => `#${2000 + index}`)

describe('Table with a part of the rows', () => {
  it('writes no row count and no row index unless it is given the count', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} rowOffset={20} getRowKey={byId} />)

    expect(table()).not.toHaveAttribute('aria-rowcount')
    expect(document.querySelector('[aria-rowindex]')).toBeNull()
  })

  it('counts the header row in aria-rowcount and numbers the header 1', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} rowCount={50} />)

    expect(table()).toHaveAttribute('aria-rowcount', '51')
    expect(document.querySelector('thead tr')).toHaveAttribute('aria-rowindex', '1')
  })

  it('numbers the rows from 2 when the part starts at the first row', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} rowCount={4} />)

    expect(indexesOf()).toEqual(['2', '3', '4', '5'])
    expect(table()).toHaveAttribute('aria-rowcount', '5')
  })

  it('numbers the rows after the offset, since the first row of the part is the row at rowOffset', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} rowCount={50} rowOffset={20} />)

    expect(indexesOf()).toEqual(['22', '23', '24', '25'])
  })

  it('reads the row count as given even when it is smaller than what the part reaches', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} rowCount={0} />)

    expect(table()).toHaveAttribute('aria-rowcount', '1')
  })

  it('gives a detail row the number of the row that it opens from, so that the count of rows stays the count of records', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} rowCount={50} rowOffset={10} getRowKey={byId} renderExpandedRow={detail} />)

    await user.click(screen.getAllByRole('button', { name: /Mostrar detalhes/ })[1])

    const detailRow = document.querySelector('[data-slot="table-detail"]') as HTMLElement

    expect(detailRow).toHaveAttribute('aria-rowindex', '13')
    expect(detailRow.previousElementSibling).toHaveAttribute('aria-rowindex', '13')
    expect(detailRow.nextElementSibling).toHaveAttribute('aria-rowindex', '14')
    expect(table()).toHaveAttribute('aria-rowcount', '51')
  })

  it('numbers neither the placeholder rows, which are hidden, nor the empty row', () => {
    const { rerender } = renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} rowCount={50} rowOffset={4} loading />)

    expect(document.querySelectorAll('tbody tr[aria-rowindex]')).toHaveLength(0)

    rerender(<></>)
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={[]} rowCount={0} empty="Nada" />)

    expect(document.querySelectorAll('tbody tr[aria-rowindex]')).toHaveLength(0)
  })

  it('keeps the index that the functions of the table receive as the position in rows', () => {
    const cell = vi.fn((row: Order, index: number) => `${index}:${row.customer}`)
    const getRowKey = vi.fn((row: Order, index: number) => `${index}:${row.id}`)
    const isRowExpandable = vi.fn((_row: Order, index: number) => index > 0)
    const renderExpandedRow = vi.fn((row: Order, index: number) => <p>{`${index}:${row.id}`}</p>)

    renderWithProviders(
      <Table
        caption="Pedidos"
        columns={[{ key: 'customer', header: 'Cliente', cell }]}
        rows={orders.slice(0, 3)}
        rowCount={100}
        rowOffset={40}
        getRowKey={getRowKey}
        isRowExpandable={isRowExpandable}
        renderExpandedRow={renderExpandedRow}
        defaultExpandedKeys={['2:#1003']}
      />
    )

    expect(cell.mock.calls.map(([, index]) => index)).toEqual([0, 1, 2])
    expect(getRowKey.mock.calls.map(([, index]) => index)).toEqual([0, 1, 2])
    expect(isRowExpandable.mock.calls.map(([, index]) => index)).toEqual([0, 1, 2])
    expect(renderExpandedRow.mock.calls.map(([, index]) => index)).toEqual([2])
    expect(screen.getByText('2:#1003')).toBeInTheDocument()
  })

  it('leaves the markup of a table without the three props as it was', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} striped selectedKeys={[]} />)

    expect(document.querySelector('[aria-rowcount], [aria-rowindex], [data-stripe-shifted], [data-stripe]')).toBeNull()
  })

  it('has no axe violations with the count, the offset, a detail row and the selection', async () => {
    const { container } = renderWithProviders(
      <>
        <Table caption="Pagina" columns={columns} rows={orders} rowCount={50} rowOffset={20} getRowKey={byId} striped selectedKeys={['#1001']} allRowKeys={keysOf(50)} defaultExpandedKeys={['#1002']} renderExpandedRow={detail} />
        <Table caption="Sem linhas" columns={columns} rows={[]} rowCount={0} empty="Nada" />
        <Table caption="Carregando" columns={columns} rows={orders} rowCount={50} rowOffset={3} loading />
      </>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Table stripes of a part of the rows', () => {
  it('follows the position in the whole set: an odd offset starts with a striped row', () => {
    renderWithProviders(<Table columns={columns} rows={orders} rowOffset={1} striped />)

    expect(stripes()).toEqual([true, false, true, false])
    expect(root()).toHaveAttribute('data-stripe-shifted')
  })

  it('keeps the plain rule of the second row for an even offset, with no marks', () => {
    renderWithProviders(<Table columns={columns} rows={orders} rowOffset={20} striped />)

    expect(stripes()).toEqual([false, false, false, false])
    expect(root()).not.toHaveAttribute('data-stripe-shifted')
  })

  it('marks the rows of an expandable table by the position in the whole set, the detail rows skipped', () => {
    renderWithProviders(<Table columns={columns} rows={orders} getRowKey={byId} rowOffset={3} striped defaultExpandedKeys={['#1001']} renderExpandedRow={detail} />)

    expect(stripes()).toEqual([true, false, true, false])
    expect(document.querySelector('[data-slot="table-detail"]')).not.toHaveAttribute('data-stripe')
  })

  it('stripes the placeholder rows of a loading part by the same rule', () => {
    renderWithProviders(<Table columns={columns} rows={orders} rowOffset={1} striped loading />)

    expect([...document.querySelectorAll('tbody tr[data-placeholder]')].map((row) => row.hasAttribute('data-stripe'))).toEqual([true, false, true, false])
  })

  it.each([0, 1, 2, 3, 6, 7])('stripes the row at position p of the whole set when p is odd, from an offset of %i', (offset) => {
    renderWithProviders(<Table columns={columns} rows={orders} rowOffset={offset} striped />)

    const byRule = rowsOf().map((row, index) => row.hasAttribute('data-stripe') || (!root().hasAttribute('data-stripe-shifted') && !root().hasAttribute('data-expandable') && (index + 1) % 2 === 0))

    expect(byRule).toEqual(rowsOf().map((_, index) => (offset + index) % 2 === 1))
  })
})

describe('Table select all over the whole set', () => {
  const Selectable = ({ initial, rows = orders.slice(0, 2), total = 10, onChange }: { initial: string[]; rows?: Order[]; total?: number; onChange?: (keys: (string | number)[]) => void }): ReactNode => (
    <Table caption="Pedidos" columns={columns} rows={rows} rowCount={total} getRowKey={byId} selectedKeys={initial} onSelectedKeysChange={onChange} allRowKeys={keysOf(total)} />
  )

  it('is unchecked and not mixed with nothing selected', () => {
    renderWithProviders(<Selectable initial={[]} />)

    expect(all()).not.toBeChecked()
    expect(all()).not.toBePartiallyChecked()
  })

  it('is mixed when only part of the whole set is selected, even if every row of the part is', () => {
    renderWithProviders(<Selectable initial={['#2000', '#2001']} rows={[{ id: '#2000', customer: 'A', total: 1, paid: true }, { id: '#2001', customer: 'B', total: 1, paid: true }]} />)

    expect(all()).toBePartiallyChecked()
    expect(all()).not.toBeChecked()
  })

  it('is mixed when a key outside the part is the only one selected', () => {
    renderWithProviders(<Selectable initial={['#2007']} />)

    expect(all()).toBePartiallyChecked()
  })

  it('is checked when every key of the set is selected', () => {
    renderWithProviders(<Selectable initial={keysOf(10)} />)

    expect(all()).toBeChecked()
    expect(all()).not.toBePartiallyChecked()
  })

  it('ignores the selected keys that are not in the set', () => {
    renderWithProviders(<Selectable initial={['#9999']} />)

    expect(all()).not.toBeChecked()
    expect(all()).not.toBePartiallyChecked()
  })

  it('asks for every key of the set from the box, keeping the order of what was selected', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<Selectable initial={['#2005']} onChange={onChange} />)

    await user.click(all())

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(['#2005', ...keysOf(10).filter((key) => key !== '#2005')])
  })

  it('asks for the keys of the set to leave, and keeps the others, when the whole set is selected', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<Selectable initial={[...keysOf(10), '#9999']} onChange={onChange} />)

    await user.click(all())

    expect(onChange).toHaveBeenCalledWith(['#9999'])
  })

  it('keeps the box of a row working on the selection of the whole set', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<Selectable initial={['#2007']} rows={[{ id: '#2000', customer: 'A', total: 1, paid: true }]} onChange={onChange} />)

    await user.click(screen.getByRole('checkbox', { name: /Selecionar linha/ }))

    expect(onChange).toHaveBeenCalledWith(['#2007', '#2000'])
  })

  it('stays enabled for a part with rows and disabled with none', () => {
    renderWithProviders(
      <>
        <Table caption="Com" columns={columns} rows={orders} getRowKey={byId} selectedKeys={[]} allRowKeys={keysOf(10)} />
        <Table caption="Sem" columns={columns} rows={[]} selectedKeys={[]} allRowKeys={keysOf(10)} />
      </>
    )
    const boxes = screen.getAllByRole('checkbox', { name: 'Selecionar todas as linhas' })

    expect(boxes[0]).toBeEnabled()
    expect(boxes[1]).toBeDisabled()
  })

  it('is the box of the rows of the table as before when allRowKeys is not given', () => {
    renderWithProviders(<Table caption="Pedidos" columns={columns} rows={orders} getRowKey={byId} selectedKeys={orders.map(byId)} />)

    expect(all()).toBeChecked()
    expect(within(table()).getAllByRole('checkbox')).toHaveLength(orders.length + 1)
  })
})
