import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Table } from '@components/common/Table/index.tsx'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { setForcedColors } from '../../../support/media.ts'
import { onRoot, part, parts } from '../../../support/hookProbes.ts'
import { unlessWebkit } from '../../../support/browserSkips.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties, ReactElement } from 'react'
import type { TableColumn } from '@components/common/Table/types.ts'

type Order = { id: string; customer: string; city: string; status: string; carrier: string; region: string; total: number }

const orders: Order[] = Array.from({ length: 24 }, (_, index) => ({
  id: `#${4800 + index}`,
  customer: `Cliente número ${index}`,
  city: 'São Paulo',
  status: index % 3 === 0 ? 'Pago' : 'Pendente',
  carrier: 'Transportadora Rápida',
  region: 'Sudeste',
  total: 100 + index * 7
}))

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true, sticky: 'start' },
  { key: 'customer', header: 'Cliente', sticky: 'start' },
  { key: 'city', header: 'Cidade' },
  { key: 'status', header: 'Situação' },
  { key: 'carrier', header: 'Transportadora' },
  { key: 'region', header: 'Região' },
  { key: 'total', header: 'Total', align: 'end', sticky: 'end', cell: (row) => `R$ ${row.total.toFixed(2)}` }
]

const wide = { '--enchase-table-element-min-width': '64rem' } as CSSProperties

const frame = (ui: ReactElement, width = 640) => (
  <div style={{ ...wide, inlineSize: width }}>{ui}</div>
)

const container = () => part('table')

const rect = (element: Element) => element.getBoundingClientRect()

const headers = () => parts('table-header')

const box = () => {
  const bounds = rect(container())
  const style = getComputedStyle(container())

  return { left: bounds.left + parseFloat(style.borderLeftWidth), right: bounds.right - parseFloat(style.borderRightWidth), top: bounds.top + parseFloat(style.borderTopWidth) }
}

const scrollBy = async (distance: number) => {
  const direction = getComputedStyle(container()).direction === 'rtl' ? -1 : 1

  container().scrollLeft = direction * distance

  await expect.poll(() => Math.abs(container().scrollLeft)).toBeGreaterThan(distance - 2)
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

const bodyRow = (index = 0) => [...parts('table-row')[index].children] as HTMLElement[]

const alpha = (color: string) => (color.startsWith('rgba') ? Number(color.split(',').at(-1)?.replace(')', '')) : 1)

afterEach(async () => {
  document.documentElement.removeAttribute('dir')
  document.documentElement.removeAttribute('style')
  document.body.removeAttribute('style')
  await setForcedColors('none')
})

describe('Table sticky columns in a real browser', () => {
  it('pins a start column to the start edge of the container while the table scrolls, in the header and in the rows', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    const first = bodyRow(3)[0]
    const loose = bodyRow(3)[3]
    const looseBefore = rect(loose).left

    expect(container().scrollWidth).toBeGreaterThan(container().clientWidth + 300)
    expect(getComputedStyle(headers()[0]).position).toBe('sticky')
    expect(getComputedStyle(headers()[2]).position).not.toBe('sticky')
    expect(rect(headers()[0]).left).toBeCloseTo(box().left, 0)

    await scrollBy(240)

    expect(rect(headers()[0]).left).toBeCloseTo(box().left, 0)
    expect(rect(first).left).toBeCloseTo(box().left, 0)
    expect(rect(loose).left).toBeLessThan(looseBefore - 200)
  })

  it('shifts each fixed column by the width of the ones before it, with two start columns', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    await scrollBy(240)

    expect(rect(headers()[1]).left).toBeCloseTo(rect(headers()[0]).right, 0)
    expect(rect(bodyRow(2)[1]).left).toBeCloseTo(rect(bodyRow(2)[0]).right, 0)
    expect(container().style.getPropertyValue('--table-sticky-start-1')).toBe(`${rect(headers()[0]).width}px`)
  })

  it('pins the end group against the end edge, before and after scrolling, and shifts two end columns', async () => {
    const two = columns.map((column, index) => (index === 5 ? { ...column, sticky: 'end' as const } : column))

    renderInBrowser(frame(<Table caption="Pedidos" columns={two} rows={orders} />))

    expect(rect(headers()[6]).right).toBeCloseTo(box().right, 0)
    expect(rect(headers()[5]).right).toBeCloseTo(rect(headers()[6]).left, 0)

    await scrollBy(200)

    expect(rect(headers()[6]).right).toBeCloseTo(box().right, 0)
    expect(rect(headers()[5]).right).toBeCloseTo(rect(headers()[6]).left, 0)
    expect(rect(bodyRow(4)[6]).right).toBeCloseTo(box().right, 0)
  })

  it('mirrors in right-to-left text: the start group sticks to the right edge and the end group to the left', async () => {
    document.documentElement.setAttribute('dir', 'rtl')
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))

    expect(rect(headers()[0]).right).toBeCloseTo(box().right, 0)
    expect(rect(headers()[6]).left).toBeCloseTo(box().left, 0)

    await scrollBy(240)

    expect(rect(headers()[0]).right).toBeCloseTo(box().right, 0)
    expect(rect(headers()[1]).right).toBeCloseTo(rect(headers()[0]).left, 0)
    expect(rect(headers()[6]).left).toBeCloseTo(box().left, 0)
  })

  it('treats a marked column outside the runs from the first and the last column as not fixed', async () => {
    const stray = columns.map((column, index) => {
      if (index === 0) return { ...column, sticky: undefined }
      if (index === 3) return { ...column, sticky: 'start' as const }
      if (index === 4) return { ...column, sticky: 'end' as const }

      return column
    })

    renderInBrowser(frame(<Table caption="Pedidos" columns={stray} rows={orders} />))
    await scrollBy(240)

    expect(headers().map((header) => header.getAttribute('data-sticky'))).toEqual([null, null, null, null, null, null, 'end'])
    expect(rect(headers()[1]).left).toBeLessThan(box().left)
    expect(getComputedStyle(headers()[3]).position).not.toBe('sticky')
    expect(getComputedStyle(headers()[4]).position).not.toBe('sticky')
  })

  it('does not fix anything when no column asks for it, and leaves no variable nor attribute on the container', () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns.map((column) => ({ ...column, sticky: undefined }))} rows={orders} />))

    expect(container().hasAttribute('data-sticky-columns')).toBe(false)
    expect(container().getAttribute('style')).toBeNull()
    expect(container().hasAttribute('data-scrolled-start')).toBe(false)
    expect(headers().some((header) => header.hasAttribute('data-sticky'))).toBe(false)
  })

  it('keeps the fixed columns opaque and above the cells that go under them', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} striped />))
    await scrollBy(240)
    const cell = bodyRow(1)[0]
    const bounds = rect(cell)

    expect(alpha(getComputedStyle(cell).backgroundColor)).toBe(1)
    expect(alpha(getComputedStyle(headers()[0]).backgroundColor)).toBe(1)
    expect(document.elementFromPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)).toBe(cell)
    expect(document.elementFromPoint(rect(headers()[1]).left + 6, rect(headers()[1]).top + 6)).toBe(headers()[1])
  })

  it('keeps the fixed columns opaque in every row state: plain, striped, selected and under the pointer', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} getRowKey={(row) => row.id} striped selectedKeys={['#4802']} onSelectedKeysChange={() => undefined} />))
    const rowOf = (index: number) => parts('table-row')[index]
    const stickyOf = (index: number) => rowOf(index).querySelector('[data-sticky="start"]') as HTMLElement
    const layers = (index: number) => getComputedStyle(stickyOf(index)).backgroundImage
    const own = (index: number) => getComputedStyle(rowOf(index)).backgroundColor

    expect(layers(0)).toBe('none')
    expect(layers(1)).toContain(own(1))
    expect(layers(2)).toContain(own(2))

    await userEvent.hover(stickyOf(0))
    expect(layers(0)).not.toBe('none')
    expect(layers(0)).toContain('linear-gradient')

    await userEvent.hover(stickyOf(2))
    expect(layers(2).match(/linear-gradient/g)?.length).toBe(2)

    for (const index of [0, 1, 2, 3]) expect(alpha(getComputedStyle(stickyOf(index)).backgroundColor), `row ${index}`).toBe(1)
  })

  it('draws the divider on the edge of the group only while there is content scrolled under it, and drops it when the scroll comes back', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    const dividerOf = (element: Element) => (getComputedStyle(element, '::after').content === 'none' ? undefined : Number(getComputedStyle(element, '::after').opacity))
    const startEdge = headers()[1]
    const endEdge = headers()[6]

    expect(container().hasAttribute('data-scrolled-start')).toBe(false)
    expect(dividerOf(startEdge)).toBe(0)
    expect(dividerOf(headers()[0])).toBeUndefined()
    expect(container().hasAttribute('data-scrolled-end')).toBe(true)
    expect(dividerOf(endEdge)).toBe(1)

    await scrollBy(120)

    expect(container().hasAttribute('data-scrolled-start')).toBe(true)
    expect(dividerOf(startEdge)).toBe(1)
    expect(dividerOf(headers()[0])).toBeUndefined()
    expect(dividerOf(bodyRow(2)[1])).toBe(1)

    container().scrollLeft = container().scrollWidth

    await expect.poll(() => container().hasAttribute('data-scrolled-end')).toBe(false)
    expect(dividerOf(endEdge)).toBe(0)

    container().scrollLeft = 0

    await expect.poll(() => container().hasAttribute('data-scrolled-start')).toBe(false)
    expect(dividerOf(startEdge)).toBe(0)
  })

  it('draws the divider on the correct side of each group in both directions', async () => {
    document.documentElement.setAttribute('dir', 'rtl')
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    await scrollBy(120)
    const edge = (element: Element) => getComputedStyle(element, '::after')

    expect(parseFloat(edge(headers()[1]).borderLeftWidth)).toBeGreaterThan(0)
    expect(parseFloat(edge(headers()[1]).borderRightWidth)).toBe(0)
    expect(parseFloat(edge(headers()[6]).borderRightWidth)).toBeGreaterThan(0)
    expect(parseFloat(edge(headers()[6]).borderLeftWidth)).toBe(0)
  })

  const forced = unlessWebkit('forcedColors') ? it : it.skip

  forced('keeps the divider visible in forced colors', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    await setForcedColors('active')
    await scrollBy(120)
    const edge = getComputedStyle(headers()[1], '::after')

    expect(edge.borderRightStyle).toBe('solid')
    expect(parseFloat(edge.borderRightWidth)).toBeGreaterThanOrEqual(1)
    expect(alpha(edge.borderRightColor)).toBe(1)
    expect(edge.opacity).toBe('1')
    expect(alpha(getComputedStyle(bodyRow(1)[0]).backgroundColor)).toBe(1)
  })

  it('stacks the corner above the header cells and these above the fixed column of the rows, with a sticky header', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} stickyHeader style={{ maxBlockSize: 220 }} />))
    container().scrollTop = 200
    await scrollBy(60)
    await expect.poll(() => container().scrollTop).toBeGreaterThan(100)

    const corner = headers()[0]
    const bounds = rect(corner)
    const z = (element: Element) => Number(getComputedStyle(element).zIndex)

    expect(Math.abs(bounds.top - box().top)).toBeLessThanOrEqual(1)
    expect(bounds.left).toBeCloseTo(box().left, 0)
    expect(z(corner)).toBeGreaterThan(z(headers()[2]))
    expect(z(headers()[2])).toBeGreaterThan(z(bodyRow(5)[0]))
    expect(document.elementFromPoint(bounds.left + 8, bounds.top + 8)).toBe(corner)
    const loose = headers().slice(2, 6).find((header) => rect(header).left > rect(headers()[1]).right + 8 && rect(header).right < rect(headers()[6]).left - 8) as HTMLElement

    expect(document.elementFromPoint(rect(loose).left + 8, rect(loose).top + 8)).toBe(loose)
    expect(alpha(getComputedStyle(corner).backgroundColor)).toBe(1)
  })

  it('keeps a sortable header that is not fixed from painting over a fixed one', async () => {
    const sortable = columns.map((column) => ({ ...column, sortable: true }))

    renderInBrowser(frame(<Table caption="Pedidos" columns={sortable} rows={orders} />))
    await scrollBy(240)
    const bounds = rect(headers()[1])
    const hit = document.elementFromPoint(bounds.right - 6, bounds.top + bounds.height / 2)

    expect(headers()[1].contains(hit)).toBe(true)
  })

  it('moves the selection column and the fixed columns together, and leaves the selection alone without a fixed column at the start', async () => {
    const selectable = (list: TableColumn<Order>[]) => <Table caption="Pedidos" columns={list} rows={orders} getRowKey={(row) => row.id} selectedKeys={[]} onSelectedKeysChange={() => undefined} />

    renderInBrowser(frame(selectable(columns)))
    await scrollBy(240)

    const select = part('table-select-header')

    expect(select.getAttribute('data-sticky')).toBe('start')
    expect(rect(select).left).toBeCloseTo(box().left, 0)
    expect(rect(headers()[0]).left).toBeCloseTo(rect(select).right, 0)
    expect(rect(headers()[1]).left).toBeCloseTo(rect(headers()[0]).right, 0)
    expect(rect(parts('table-select')[3]).left).toBeCloseTo(box().left, 0)
  })

  it('leaves the selection column loose when only the end has a fixed column', async () => {
    const endOnly = columns.map((column) => (column.sticky === 'start' ? { ...column, sticky: undefined } : column))

    renderInBrowser(frame(<Table caption="Pedidos" columns={endOnly} rows={orders} getRowKey={(row) => row.id} selectedKeys={[]} onSelectedKeysChange={() => undefined} />))

    expect(part('table-select-header').hasAttribute('data-sticky')).toBe(false)
    expect(headers()[6].getAttribute('data-sticky')).toBe('end')
  })

  it('keeps the placeholder rows of a loading table fixed too', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 4)} loading />))
    await scrollBy(240)

    expect(rect(parts('table-row')[1].children[0]).left).toBeCloseTo(box().left, 0)
    expect(alpha(getComputedStyle(parts('table-row')[1].children[0]).backgroundColor)).toBe(1)
  })

  it('follows a change in the width of a fixed column without a re-render', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    await scrollBy(240)
    const widthBefore = rect(headers()[0]).width

    bodyRow(0)[0].textContent = 'um pedido com um número bem mais comprido'

    await expect.poll(() => rect(headers()[0]).width).toBeGreaterThan(widthBefore + 40)
    await expect.poll(() => rect(headers()[1]).left).toBeCloseTo(rect(headers()[0]).right, 0)
  })

  it('writes the measured size of each group as the scroll padding, so a focused control is not hidden behind a fixed column', async () => {
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    const style = getComputedStyle(container())
    const start = rect(headers()[0]).width + rect(headers()[1]).width

    expect(parseFloat(style.scrollPaddingLeft)).toBeCloseTo(start, 0)
    expect(parseFloat(style.scrollPaddingRight)).toBeCloseTo(rect(headers()[6]).width, 0)
  })

  it('scrolls a control that gets the keyboard focus out from behind the start group', async () => {
    const withButtons: TableColumn<Order>[] = columns.map((column) => (column.key === 'city' ? { ...column, cell: (row: Order) => <button type="button">Abrir {row.id}</button> } : column))

    renderInBrowser(
      <>
        <button type="button">Antes</button>
        {frame(<Table caption="Pedidos" columns={withButtons} rows={orders} />)}
      </>
    )
    const target = page.getByRole('button', { name: 'Abrir #4800' }).element() as HTMLElement
    const groupWidth = rect(headers()[0]).width + rect(headers()[1]).width

    await scrollBy(rect(target).left - box().left - groupWidth / 2 + container().scrollLeft)
    expect(rect(target).left).toBeLessThan(box().left + groupWidth)

    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(target)

    await expect.poll(() => rect(target).left).toBeGreaterThanOrEqual(box().left + groupWidth - 1)
  })

  it('scrolls a control that gets the keyboard focus out from behind the end group', async () => {
    const withButtons: TableColumn<Order>[] = columns.map((column) => (column.key === 'region' ? { ...column, cell: (row: Order) => <button type="button">Abrir {row.id}</button> } : column))

    renderInBrowser(
      <>
        <button type="button">Antes</button>
        {frame(<Table caption="Pedidos" columns={withButtons} rows={orders} />)}
      </>
    )
    const target = page.getByRole('button', { name: 'Abrir #4800' }).element() as HTMLElement
    const endWidth = rect(headers()[6]).width

    await scrollBy(container().scrollLeft + rect(target).right - (box().right - endWidth) - 25)
    expect(rect(target).right).toBeGreaterThan(box().right - endWidth + 20)

    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(target)
    await expect.poll(() => rect(target).right).toBeLessThanOrEqual(box().right - endWidth + 1)
  })

  it('fits a 320 px viewport without scrolling the page', async () => {
    renderInBrowser(<div style={{ ...wide, inlineSize: 320 }}><Table caption="Pedidos" columns={columns} rows={orders} getRowKey={(row) => row.id} selectedKeys={[]} /></div>)
    await scrollBy(240)

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
  })

  it('takes its colors and divider from the hooks', async () => {
    onRoot({ '--enchase-table-cell-background-sticky': 'rgb(1, 2, 3)', '--enchase-table-cell-border-color-sticky': 'rgb(4, 5, 6)', '--enchase-table-cell-border-width-sticky': '3px' })
    renderInBrowser(frame(<Table caption="Pedidos" columns={columns} rows={orders} />))
    await scrollBy(120)
    const edge = getComputedStyle(headers()[1], '::after')

    expect(getComputedStyle(bodyRow(0)[0]).backgroundColor).toBe('rgb(1, 2, 3)')
    expect([edge.borderRightColor, edge.borderRightWidth]).toEqual(['rgb(4, 5, 6)', '3px'])
  })

  it.each(['light', 'dark'] as const)('has no accessibility violations in the %s theme, with fixed columns, selection and a sticky header', async (mode) => {
    document.body.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.style.color = 'var(--enchase-color-text-primary)'
    renderInBrowser(
      <main>{frame(<Table caption="Pedidos" columns={columns} rows={orders.slice(0, 6)} getRowKey={(row) => row.id} striped selectedKeys={['#4801']} onSelectedKeysChange={() => undefined} stickyHeader style={{ maxBlockSize: 260 }} />)}</main>,
      'never',
      mode
    )
    await waitForSettled(() => document.body)
    await scrollBy(200)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})
