import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Button } from '@components/common/Button/index.tsx'
import { Table } from '@components/common/Table/index.tsx'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { onRoot, part, parts } from '../../../support/hookProbes.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties } from 'react'
import type { TableColumn, TableRowKey } from '@components/common/Table/types.ts'

type Order = { id: string; customer: string; city: string; status: string; carrier: string; total: number }

const orders: Order[] = Array.from({ length: 12 }, (_, index) => ({
  id: `#${4800 + index}`,
  customer: `Cliente número ${index}`,
  city: 'São Paulo',
  status: index % 3 === 0 ? 'Pago' : 'Pendente',
  carrier: 'Transportadora Rápida',
  total: 100 + index * 7
}))

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true },
  { key: 'customer', header: 'Cliente' },
  { key: 'city', header: 'Cidade' },
  { key: 'status', header: 'Situação' },
  { key: 'carrier', header: 'Transportadora' },
  { key: 'total', header: 'Total', align: 'end', cell: (row) => `R$ ${row.total.toFixed(2)}` }
]

const detail = (row: Order) => (
  <div>
    <strong>Entrega do pedido {row.id}</strong>
    <p>Itens separados no depósito e aguardando a coleta da transportadora.</p>
    <Button size="sm">Rastrear {row.id}</Button>
  </div>
)

const wide = { '--enchase-table-element-min-width': '64rem' } as CSSProperties

const container = () => part('table')

const rect = (element: Element) => element.getBoundingClientRect()

const box = () => {
  const bounds = rect(container())
  const style = getComputedStyle(container())

  return { left: bounds.left + parseFloat(style.borderLeftWidth), right: bounds.right - parseFloat(style.borderRightWidth) }
}

const toggle = (id: string) => page.getByRole('button', { name: new RegExp(`(Mostrar|Ocultar) detalhes ${id}`) }).element() as HTMLButtonElement

const alpha = (color: string) => (color.startsWith('rgba') ? Number(color.split(',').at(-1)?.replace(')', '')) : 1)

const scrollBy = async (distance: number) => {
  const direction = getComputedStyle(container()).direction === 'rtl' ? -1 : 1

  container().scrollLeft = direction * distance

  await expect.poll(() => Math.abs(container().scrollLeft)).toBeGreaterThan(distance - 2)
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

afterEach(() => {
  document.documentElement.removeAttribute('dir')
  document.documentElement.removeAttribute('style')
  document.body.removeAttribute('style')
})

describe('Table expandable rows in a real browser', () => {
  it('puts a toggle named after the row in a column after the selection, with a hidden name on its header', () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 3)} getRowKey={(row) => row.id} selectedKeys={[]} renderExpandedRow={detail} />)
    expect(page.getByRole('columnheader', { name: 'Detalhes' }).element()).toBe(part('table-expand-header'))
    expect(parts('table-row')[0].children[0]).toBe(parts('table-select')[0])
    expect(parts('table-row')[0].children[1]).toBe(parts('table-expand')[0])
    expect(part('table-expand-header').textContent).toBe('Detalhes')
    expect(page.getByRole('button', { name: 'Mostrar detalhes #4800' }).element()).toBe(parts('table-expand-toggle')[0])
    expect(toggle('#4802').getAttribute('aria-expanded')).toBe('false')
  })

  it('opens the detail row right after its row with a click, closes it with another, and keeps the focus on the button', async () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 4)} getRowKey={(row) => row.id} renderExpandedRow={detail} />)

    await userEvent.click(toggle('#4801'))

    const row = toggle('#4801').closest('tr') as HTMLElement
    const open = row.nextElementSibling as HTMLElement

    expect(toggle('#4801').getAttribute('aria-expanded')).toBe('true')
    expect(toggle('#4801').getAttribute('aria-controls')).toBe(open.id)
    expect(open.getAttribute('data-slot')).toBe('table-detail')
    expect(open.querySelector('td')?.getAttribute('colspan')).toBe('7')
    expect(page.getByRole('button', { name: 'Ocultar detalhes #4801' }).element()).toBe(toggle('#4801'))
    expect(document.activeElement).toBe(toggle('#4801'))
    expect(parts('table-detail')).toHaveLength(1)

    await userEvent.click(toggle('#4801'))

    expect(toggle('#4801').getAttribute('aria-expanded')).toBe('false')
    expect(toggle('#4801').hasAttribute('aria-controls')).toBe(false)
    expect(parts('table-detail')).toHaveLength(0)
    expect(document.getElementById(open.id)).toBeNull()
    expect(document.activeElement).toBe(toggle('#4801'))
  })

  it('toggles with Enter and with Space from the keyboard, in the tab order, and keeps the focus on the button', async () => {
    renderInBrowser(
      <>
        <button type="button">Antes</button>
        <Table caption="Pedidos" columns={columns} rows={orders.slice(0, 3)} getRowKey={(row) => row.id} renderExpandedRow={detail} />
      </>
    )

    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(toggle('#4800'))

    await userEvent.keyboard('{Enter}')
    expect(toggle('#4800').getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(toggle('#4800'))

    await userEvent.keyboard(' ')
    expect(toggle('#4800').getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle('#4800'))

    await userEvent.keyboard('{Enter}')
    await userEvent.tab()
    expect(document.activeElement).toBe(page.getByRole('button', { name: 'Rastrear #4800' }).element())
  })

  it('shows the whole detail inside the visible window of a table wider than its box, before and after scrolling', async () => {
    renderInBrowser(
      <div style={{ ...wide, inlineSize: 420 }}>
        <Table caption="Pedidos" columns={columns} rows={orders.slice(0, 4)} getRowKey={(row) => row.id} renderExpandedRow={detail} />
      </div>
    )
    await userEvent.click(toggle('#4801'))
    const content = part('table-detail-content')
    const check = async () => {
      expect(rect(content).left).toBeCloseTo(box().left, 0)
      expect(rect(content).width).toBeCloseTo(container().clientWidth, 0)
      expect(rect(content).right).toBeLessThanOrEqual(box().right + 1)

      const heading = content.querySelector('strong') as HTMLElement

      expect(rect(heading).left).toBeGreaterThanOrEqual(box().left)
      expect(rect(heading).right).toBeLessThanOrEqual(box().right)
    }

    expect(container().scrollWidth).toBeGreaterThan(container().clientWidth + 300)
    await check()

    await scrollBy(300)
    await check()

    container().scrollLeft = container().scrollWidth
    await expect.poll(() => container().scrollLeft).toBeGreaterThan(container().scrollWidth - container().clientWidth - 2)
    await check()
  })

  it('keeps the detail inside the window in right-to-left text', async () => {
    document.documentElement.setAttribute('dir', 'rtl')
    renderInBrowser(
      <div style={{ ...wide, inlineSize: 420 }}>
        <Table caption="Pedidos" columns={columns} rows={orders.slice(0, 4)} getRowKey={(row) => row.id} renderExpandedRow={detail} />
      </div>
    )
    await userEvent.click(toggle('#4801'))
    await scrollBy(250)
    const content = part('table-detail-content')

    expect(rect(content).right).toBeCloseTo(box().right, 0)
    expect(rect(content).width).toBeCloseTo(container().clientWidth, 0)
  })

  it('keeps the detail visible while the fixed columns stay pinned', async () => {
    const pinned = columns.map((column, index) => (index === 0 ? { ...column, sticky: 'start' as const } : index === 5 ? { ...column, sticky: 'end' as const } : column))

    renderInBrowser(
      <div style={{ ...wide, inlineSize: 520 }}>
        <Table caption="Pedidos" columns={pinned} rows={orders.slice(0, 4)} getRowKey={(row) => row.id} selectedKeys={[]} renderExpandedRow={detail} />
      </div>
    )
    await userEvent.click(toggle('#4801'))
    await scrollBy(280)
    const content = part('table-detail-content')

    expect(rect(content).left).toBeCloseTo(box().left, 0)
    expect(rect(content).width).toBeCloseTo(container().clientWidth, 0)
    expect(rect(part('table-select-header')).left).toBeCloseTo(box().left, 0)
    expect(part('table-expand-header').getAttribute('data-sticky')).toBe('start')
    expect(rect(parts('table-header')[0]).left).toBeCloseTo(rect(part('table-expand-header')).right, 0)
    expect(rect(parts('table-header')[5]).right).toBeCloseTo(box().right, 0)
  })

  it('does not scroll the page in 320 px with selection, a fixed column and an open detail', async () => {
    const pinned = columns.map((column, index) => (index === 0 ? { ...column, sticky: 'start' as const } : column))

    renderInBrowser(
      <div style={{ inlineSize: 320 }}>
        <Table caption="Pedidos" columns={pinned} rows={orders.slice(0, 4)} getRowKey={(row) => row.id} selectedKeys={[]} defaultExpandedKeys={['#4801']} renderExpandedRow={detail} />
      </div>
    )
    await scrollBy(150)

    expect(parts('table-detail')).toHaveLength(1)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
    expect(rect(part('table-detail-content')).width).toBeLessThanOrEqual(320)
  })

  it('stripes the data rows only, with the detail rows in between', () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 6)} getRowKey={(row) => row.id} striped defaultExpandedKeys={['#4800', '#4803']} renderExpandedRow={detail} />)
    const shaded = (id: string) => getComputedStyle(toggle(id).closest('tr') as HTMLElement).backgroundColor
    const plain = 'rgba(0, 0, 0, 0)'

    expect(['#4800', '#4801', '#4802', '#4803', '#4804', '#4805'].map(shaded)).toEqual([plain, expect.not.stringMatching(/^rgba\(0, 0, 0, 0\)$/), plain, expect.not.stringMatching(/^rgba\(0, 0, 0, 0\)$/), plain, expect.not.stringMatching(/^rgba\(0, 0, 0, 0\)$/)])
    expect(getComputedStyle(parts('table-detail')[0].querySelector('td') as HTMLElement).backgroundColor).not.toBe(plain)
  })

  it('draws no line between an open row and its detail, and keeps the line below the detail', () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 4)} getRowKey={(row) => row.id} defaultExpandedKeys={['#4801']} renderExpandedRow={detail} />)
    const bottom = (element: Element) => parseFloat(getComputedStyle(element).borderBottomWidth)
    const row = toggle('#4801').closest('tr') as HTMLElement

    expect(bottom(row.children[0])).toBe(0)
    expect(bottom(row.previousElementSibling?.children[0] as Element)).toBe(1)
    expect(bottom(parts('table-detail-cell')[0])).toBe(1)
  })

  it('has no toggle in the placeholder rows, and no detail while loading', () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 3)} getRowKey={(row) => row.id} defaultExpandedKeys={['#4801']} loading renderExpandedRow={detail} />)

    expect(parts('table-expand-toggle')).toHaveLength(0)
    expect(parts('table-detail')).toHaveLength(0)
    expect(parts('table-expand')).toHaveLength(3)
  })

  it('keeps the width of the first columns when the table starts loading', async () => {
    const Harness = () => {
      const [loading, setLoading] = useState(false)

      return (
        <>
          <button type="button" onClick={() => setLoading(true)}>Carregar</button>
          <Table caption="Pedidos" columns={columns} rows={orders.slice(0, 3)} getRowKey={(row) => row.id} loading={loading} renderExpandedRow={detail} />
        </>
      )
    }

    renderInBrowser(<Harness />)
    const before = rect(part('table-expand-header')).width

    await userEvent.click(page.getByRole('button', { name: 'Carregar' }))

    expect(rect(part('table-expand-header')).width).toBeCloseTo(before, 0)
  })

  it('makes each toggle at least 24 by 24 px, and shows a ring inside it for the keyboard', async () => {
    renderInBrowser(
      <>
        <button type="button">Antes</button>
        <Table caption="Pedidos" columns={columns} rows={orders.slice(0, 3)} getRowKey={(row) => row.id} size="sm" renderExpandedRow={detail} />
      </>
    )

    for (const button of parts('table-expand-toggle')) {
      expect(rect(button).width).toBeGreaterThanOrEqual(24)
      expect(rect(button).height).toBeGreaterThanOrEqual(24)
    }

    await userEvent.tab()
    await userEvent.tab()
    const ring = getComputedStyle(document.activeElement as HTMLElement)

    expect(ring.outlineStyle).toBe('solid')
    expect(parseFloat(ring.outlineWidth)).toBeGreaterThanOrEqual(2)
    expect(parseFloat(ring.outlineOffset)).toBeLessThan(0)
  })

  it('draws the chevron toward the end when closed and down when open, mirrored in right-to-left text', async () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 3)} getRowKey={(row) => row.id} renderExpandedRow={detail} />)
    const turn = () => getComputedStyle(toggle('#4800').querySelector('[data-slot="table-expand-icon"]') as SVGElement).transform

    expect(turn()).toBe('none')

    await userEvent.click(toggle('#4800'))

    expect(turn()).toBe('matrix(0, 1, -1, 0, 0, 0)')

    await userEvent.click(toggle('#4800'))
    document.documentElement.setAttribute('dir', 'rtl')

    expect(turn()).toBe('matrix(-1, 0, 0, 1, 0, 0)')
  })

  it('does not animate: the detail row appears at once', async () => {
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 3)} getRowKey={(row) => row.id} renderExpandedRow={detail} />, 'auto')
    await userEvent.click(toggle('#4800'))

    expect(part('table-detail').getAnimations({ subtree: true })).toHaveLength(0)
  })

  it('takes the look of the toggle and of the detail from the hooks', async () => {
    onRoot({
      '--enchase-table-detail-background': 'rgb(1, 2, 3)',
      '--enchase-table-detail-content-padding-block': '13px',
      '--enchase-table-detail-content-padding-inline': '17px',
      '--enchase-table-expand-toggle-color': 'rgb(4, 5, 6)',
      '--enchase-table-expand-toggle-size': '30px',
      '--enchase-table-expand-toggle-radius': '3px',
      '--enchase-table-expand-icon-size': '14px'
    })
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 2)} getRowKey={(row) => row.id} defaultExpandedKeys={['#4801']} renderExpandedRow={detail} />)
    const content = getComputedStyle(part('table-detail-content'))
    const button = getComputedStyle(parts('table-expand-toggle')[0])

    expect(getComputedStyle(part('table-detail-cell')).backgroundColor).toBe('rgb(1, 2, 3)')
    expect([content.paddingTop, content.paddingLeft]).toEqual(['13px', '17px'])
    expect([button.color, button.width, button.height, button.borderTopLeftRadius]).toEqual(['rgb(4, 5, 6)', '30px', '30px', '3px'])
    expect([getComputedStyle(part('table-expand-icon')).width, getComputedStyle(part('table-expand-icon')).height]).toEqual(['14px', '14px'])
  })

  it('takes the small padding of the detail from its own hooks', () => {
    onRoot({ '--enchase-table-detail-content-padding-block-sm': '5px', '--enchase-table-detail-content-padding-inline-sm': '7px' })
    renderInBrowser(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 2)} getRowKey={(row) => row.id} size="sm" defaultExpandedKeys={['#4801']} renderExpandedRow={detail} />)
    const content = getComputedStyle(part('table-detail-content'))

    expect([content.paddingTop, content.paddingLeft]).toEqual(['5px', '7px'])
  })

  it('is controlled by expandedKeys and reports every change with the whole list', async () => {
    const changes = vi.fn()
    const Harness = () => {
      const [keys, setKeys] = useState<TableRowKey[]>(['#4802'])

      return (
        <Table
          caption="Pedidos"
          columns={columns}
          rows={orders.slice(0, 4)}
          getRowKey={(row) => row.id}
          expandedKeys={keys}
          onExpandedKeysChange={(next) => {
            changes(next)
            setKeys(next)
          }}
          renderExpandedRow={detail}
        />
      )
    }

    renderInBrowser(<Harness />)
    expect(toggle('#4802').getAttribute('aria-expanded')).toBe('true')

    await userEvent.click(toggle('#4800'))
    await userEvent.click(toggle('#4802'))

    expect(changes.mock.calls).toEqual([[['#4802', '#4800']], [['#4800']]])
    expect(parts('table-detail')).toHaveLength(1)
  })

  it.each(['light', 'dark'] as const)('has no accessibility violations in the %s theme, with an open row, selection and a fixed column', async (mode) => {
    document.body.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.style.color = 'var(--enchase-color-text-primary)'
    const pinned = columns.map((column, index) => (index === 0 ? { ...column, sticky: 'start' as const } : column))

    renderInBrowser(
      <main>
        <Table caption="Pedidos" columns={pinned} rows={orders.slice(0, 5)} getRowKey={(row) => row.id} striped selectedKeys={['#4801']} onSelectedKeysChange={() => undefined} defaultExpandedKeys={['#4802']} isRowExpandable={(row) => row.id !== '#4803'} renderExpandedRow={detail} />
      </main>,
      'never',
      mode
    )
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
    expect(alpha(getComputedStyle(parts('table-detail-cell')[0]).backgroundColor)).toBe(1)
  })
})
