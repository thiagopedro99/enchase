import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Table } from '@components/common/Table/index.tsx'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { part, parts } from '../../../support/hookProbes.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { TableColumn, TableRowKey } from '@components/common/Table/types.ts'

type Order = { id: string; customer: string; total: number }

const total = 100

const everyOrder: Order[] = Array.from({ length: total }, (_, index) => ({ id: `#${4800 + index}`, customer: `Cliente ${index}`, total: 100 + index }))

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true },
  { key: 'customer', header: 'Cliente' },
  { key: 'total', header: 'Total', align: 'end' }
]

const allKeys = everyOrder.map((order) => order.id)

const pageOf = (offset: number, size = 10) => everyOrder.slice(offset, offset + size)

const rowsOf = () => parts('table-row')

const background = (row: Element) => getComputedStyle(row).backgroundColor

afterEach(() => {
  document.body.removeAttribute('style')
})

describe('Table with a part of the rows in a real browser', () => {
  it.each([0, 1, 2, 3, 50, 51])('gives the row at the same position of the whole set the same stripe wherever the part starts, from %i', (offset) => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={pageOf(offset, 6)} rowCount={total} rowOffset={offset} getRowKey={(row) => row.id} striped />)

    const painted = rowsOf().map((row) => background(row))
    const plain = background(rowsOf()[0].parentElement as HTMLElement)

    const odd = painted.filter((_, index) => (offset + index) % 2 === 1)
    const even = painted.filter((_, index) => (offset + index) % 2 === 0)

    expect(new Set(odd).size, JSON.stringify({ offset, odd })).toBe(1)
    expect(new Set(even).size, JSON.stringify({ offset, even })).toBe(1)
    expect(odd[0], JSON.stringify({ offset, odd, even, plain })).not.toBe(even[0])
  })

  it('draws the same stripes at position 5 whether it is reached by a part that starts at 4 or at 5', () => {
    const colorAtFive = (offset: number) => {
      const { unmount } = renderInBrowser(<Table caption="Pedidos" columns={columns} rows={pageOf(offset, 4)} rowOffset={offset} getRowKey={(row) => row.id} striped />)
      const color = background(rowsOf()[5 - offset])

      unmount()

      return color
    }

    expect(colorAtFive(4)).toBe(colorAtFive(5))
  })

  it('draws the table of the same size and in the same place with the count and the offset as without them', () => {
    const measure = () => {
      const bounds = part('table').getBoundingClientRect()

      return [bounds.width, bounds.height, ...rowsOf().map((row) => row.getBoundingClientRect().height)].map((value) => Math.round(value * 100) / 100)
    }

    const { unmount } = renderInBrowser(<Table caption="Pedidos" columns={columns} rows={pageOf(20, 8)} getRowKey={(row) => row.id} striped selectedKeys={[]} />)
    const plain = measure()

    unmount()
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={pageOf(20, 8)} getRowKey={(row) => row.id} striped selectedKeys={[]} rowCount={total} rowOffset={20} allRowKeys={allKeys} />)

    expect(measure()).toEqual(plain)
  })

  it('exposes the position of each row and the size of the set in the accessibility tree', async () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={pageOf(20, 3)} rowCount={total} rowOffset={20} getRowKey={(row) => row.id} />)

    expect(page.getByRole('table').element()).toHaveAttribute('aria-rowcount', '101')
    expect(parts('table-head')[0].querySelector('tr')).toHaveAttribute('aria-rowindex', '1')
    expect(rowsOf().map((row) => row.getAttribute('aria-rowindex'))).toEqual(['22', '23', '24'])
  })

  it('selects the whole set from the box in the header, and marks it mixed while only part of it is selected', async () => {
    const Page = () => {
      const [selected, setSelected] = useState<TableRowKey[]>([])

      return (
        <>
          <Table caption="Pedidos" columns={columns} rows={pageOf(30, 5)} getRowKey={(row) => row.id} rowCount={total} rowOffset={30} allRowKeys={allKeys} selectedKeys={selected} onSelectedKeysChange={setSelected} />
          <output>{selected.length}</output>
        </>
      )
    }

    renderInBrowser(<Page />)

    const header = () => page.getByRole('checkbox', { name: 'Selecionar todas as linhas' }).element() as HTMLInputElement

    await userEvent.click(parts('checkbox')[1])

    expect(header().indeterminate).toBe(true)
    expect(header().checked).toBe(false)

    await userEvent.click(parts('checkbox')[0])

    await expect.poll(() => document.querySelector('output')?.textContent).toBe(String(total))
    expect(header().checked).toBe(true)
    expect(header().indeterminate).toBe(false)

    await userEvent.click(parts('checkbox')[0])

    await expect.poll(() => document.querySelector('output')?.textContent).toBe('0')
  })

  it.each(['light', 'dark'] as const)('has no accessibility violations in the %s theme, with the count, the offset, a detail row and the selection', async (mode) => {
    document.body.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.style.color = 'var(--enchase-color-text-primary)'

    renderInBrowser(
      <main>
        <Table caption="Pedidos" columns={columns} rows={pageOf(31, 6)} getRowKey={(row) => row.id} rowCount={total} rowOffset={31} allRowKeys={allKeys} striped selectedKeys={['#4832']} onSelectedKeysChange={() => undefined} defaultExpandedKeys={['#4833']} renderExpandedRow={(row) => <p>{`Detalhes de ${row.customer}`}</p>} />
      </main>,
      'never',
      mode
    )
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})
