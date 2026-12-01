import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Button } from '@components/common/Button/index.tsx'
import { Table } from '@components/common/Table/index.tsx'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { part, parts } from '../../../support/hookProbes.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties, ReactNode } from 'react'
import type { TableColumn } from '@components/common/Table/types.ts'

type Order = { id: string; customer: string; city: string; total: number }

const orders: Order[] = Array.from({ length: 12 }, (_, index) => ({ id: `#${4800 + index}`, customer: `Cliente número ${index}`, city: 'São Paulo', total: 100 + index * 7 }))

const pin = (extra: ReactNode, size = 16) => (
  <span data-testid="pin" style={{ display: 'block', blockSize: size, inlineSize: size, background: 'currentColor' }}>
    {extra}
  </span>
)

const columnsWith = (extra: boolean, patch: Partial<TableColumn<Order>> = {}): TableColumn<Order>[] => [
  { key: 'id', header: 'Pedido', rowHeader: true, ...(extra ? { headerExtra: pin(null, patch.sortable ? 24 : 16), ...patch } : {}) },
  { key: 'customer', header: 'Cliente', ...(extra ? { headerExtra: pin(null, patch.sortable ? 24 : 16), ...patch } : {}) },
  { key: 'total', header: 'Total', align: 'end', ...(extra ? { headerExtra: pin(null, patch.sortable ? 24 : 16), ...patch } : {}) }
]

const centered: TableColumn<Order>[] = [{ key: 'id', header: 'Pedido', align: 'center', headerExtra: pin(null) }]

const rect = (element: Element) => element.getBoundingClientRect()

const headers = () => parts('table-header')

const extras = () => parts('table-header-extra')

const labelOf = (header: HTMLElement) => document.getElementById(header.getAttribute('aria-labelledby') ?? '') as HTMLElement

const paintBody = () => {
  document.body.style.backgroundColor = 'var(--enchase-color-background)'
  document.body.style.color = 'var(--enchase-color-text-primary)'
}

afterEach(() => {
  document.documentElement.removeAttribute('dir')
  document.documentElement.removeAttribute('style')
  document.body.removeAttribute('style')
})

describe('Table headerExtra in a real browser', () => {
  it.each([false, true])('keeps the header cell as tall as in the same table without extras, to the pixel that the baseline of a font may move (sortable: %s)', (sortable) => {
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <Table caption="Sem" columns={columnsWith(false).map((column) => ({ ...column, sortable }))} rows={orders.slice(0, 2)} />
        <Table caption="Com" columns={columnsWith(true, { sortable })} rows={orders.slice(0, 2)} />
      </div>
    )
    const [plain, extra] = [headers().slice(0, 3), headers().slice(3)]

    plain.forEach((cell, index) => expect(Math.abs(rect(cell).height - rect(extra[index]).height), `${rect(cell).height} and ${rect(extra[index]).height}`).toBeLessThanOrEqual(1))
  })

  it('keeps the header and the extra on the same line, centered on the same axis', () => {
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <Table caption="Com" columns={columnsWith(true, { sortable: true })} rows={orders.slice(0, 2)} />
      </div>
    )

    headers().forEach((cell) => {
      const extra = cell.querySelector('[data-slot="table-header-extra"]') as HTMLElement
      const label = labelOf(cell)

      expect(Math.abs(rect(extra).top + rect(extra).height / 2 - (rect(label).top + rect(label).height / 2))).toBeLessThanOrEqual(1)
    })
  })

  it.each([
    ['ltr', 1],
    ['rtl', -1]
  ] as const)('puts the extra after the header in start and center columns, and before it in end columns, in %s', (dir, sign) => {
    document.documentElement.setAttribute('dir', dir)
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <Table caption="Com" columns={[...columnsWith(true).slice(1), ...centered]} rows={orders.slice(0, 2)} />
      </div>
    )
    const [customer, total, center] = headers()
    const gap = (cell: HTMLElement) => {
      const label = rect(labelOf(cell))
      const extra = rect(cell.querySelector('[data-slot="table-header-extra"]') as Element)

      return sign * (extra.left - label.left)
    }

    expect(gap(customer)).toBeGreaterThan(0)
    expect(gap(center)).toBeGreaterThan(0)
    expect(gap(total)).toBeLessThan(0)
  })

  it('keeps the text of an end column flush with the numbers under it', () => {
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <Table caption="Com" columns={columnsWith(true)} rows={orders.slice(0, 2)} />
      </div>
    )
    const total = headers()[2]
    const cell = parts('table-cell').find((item) => item.getAttribute('data-align') === 'end') as HTMLElement

    expect(Math.abs(rect(labelOf(total)).right - (rect(cell).right - parseFloat(getComputedStyle(cell).paddingRight)))).toBeLessThanOrEqual(1)
  })

  it('makes the header cell the containing block of an absolute child, and keeps position sticky where it was asked', () => {
    const overlay = <span data-testid="overlay" style={{ position: 'absolute', inset: 0 }} />

    renderInBrowser(
      <div style={{ inlineSize: 640, '--enchase-table-element-min-width': '48rem' } as CSSProperties}>
        <Table caption="Plain" columns={[{ key: 'id', header: 'Pedido', headerExtra: overlay }]} rows={orders.slice(0, 2)} />
        <Table caption="Sticky" stickyHeader columns={[{ key: 'id', header: 'Pedido', sticky: 'start', headerExtra: overlay }, { key: 'customer', header: 'Cliente', headerExtra: overlay }]} rows={orders.slice(0, 2)} style={{ maxBlockSize: 120 }} />
      </div>
    )
    const [plain, sticky, loose] = headers()
    const covers = (cell: HTMLElement, index: number) => {
      const box = rect(document.querySelectorAll('[data-testid="overlay"]')[index])
      const outer = rect(cell)

      expect(Math.abs(box.left - outer.left)).toBeLessThanOrEqual(1)
      expect(Math.abs(box.top - outer.top)).toBeLessThanOrEqual(1)
      expect(box.width).toBeGreaterThanOrEqual(outer.width - 2)
    }

    expect(getComputedStyle(plain).position).toBe('relative')
    expect(getComputedStyle(sticky).position).toBe('sticky')
    expect(getComputedStyle(loose).position).toBe('sticky')
    covers(plain, 0)
    covers(sticky, 1)
    covers(loose, 2)
  })

  it('keeps the extra clickable over the sort button, which covers the whole cell', async () => {
    const onFilter = vi.fn()
    const onSortChange = vi.fn()

    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <Table
          caption="Com"
          columns={[{ key: 'customer', header: 'Cliente', sortable: true, headerExtra: <Button size="sm" variant="outline" iconOnly aria-label="Filtrar" onClick={onFilter} style={{ '--enchase-control-height-sm': '1.5rem' } as CSSProperties} /> }]}
          rows={orders.slice(0, 2)}
          onSortChange={onSortChange}
        />
      </div>
    )

    await userEvent.click(page.getByRole('button', { name: 'Filtrar' }))

    expect(onFilter).toHaveBeenCalledTimes(1)
    expect(onSortChange).not.toHaveBeenCalled()

    await userEvent.click(page.getByRole('button', { name: 'Cliente' }))

    expect(onSortChange).toHaveBeenCalledTimes(1)
  })

  it('wraps a long header inside the cell and keeps the extra on the first line in a column of 80 px', () => {
    renderInBrowser(
      <div style={{ inlineSize: 320 }}>
        <Table caption="Com" columns={[{ key: 'customer', header: 'Cliente da região metropolitana', width: '80px', sortable: true, headerExtra: pin(null) }]} rows={orders.slice(0, 2)} />
      </div>
    )
    const cell = headers()[0]

    expect(rect(extras()[0]).right).toBeLessThanOrEqual(rect(cell).right + 0.5)
    expect(rect(extras()[0]).left).toBeGreaterThanOrEqual(rect(cell).left - 0.5)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
  })

  it('spaces the extra from the header by --enchase-table-header-extra-gap', () => {
    document.documentElement.style.setProperty('--enchase-table-header-extra-gap', '20px')
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <Table caption="Com" columns={[{ key: 'customer', header: 'Cliente', headerExtra: pin(null) }]} rows={orders.slice(0, 2)} />
      </div>
    )

    expect(Math.abs(rect(extras()[0]).left - rect(labelOf(headers()[0])).right - 20)).toBeLessThanOrEqual(1)
  })

  it('names the cell from the header alone', () => {
    renderInBrowser(
      <div style={{ inlineSize: 640 }}>
        <Table caption="Com" columns={columnsWith(true, { headerExtra: <Button size="sm" variant="outline">Filtrar</Button> })} rows={orders.slice(0, 2)} />
      </div>
    )

    expect(part('table-header').getAttribute('aria-labelledby')).toBeTruthy()
    expect(labelOf(headers()[1]).textContent).toBe('Cliente')
  })

  it.each(['light', 'dark'] as const)('has no accessibility violations in the %s theme, with the extra beside a sort button, in a sticky header', async (mode) => {
    paintBody()
    renderInBrowser(
      <main>
        <div style={{ inlineSize: 640 }}>
          <Table
            caption="Pedidos"
            columns={columnsWith(true, { sortable: true, headerExtra: <Button size="sm" variant="outline" iconOnly aria-label="Filtrar" style={{ '--enchase-control-height-sm': '1.5rem' } as CSSProperties} /> })}
            rows={orders.slice(0, 6)}
            sort={{ key: 'customer', direction: 'ascending' }}
            stickyHeader
            bordered
            style={{ maxBlockSize: 260 }}
          />
        </div>
      </main>,
      'never',
      mode
    )
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})
