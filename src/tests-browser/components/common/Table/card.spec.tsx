import { afterEach, describe, expect, it } from 'vitest'

import { Card } from '@components/common/Card/index.tsx'
import { Table } from '@components/common/Table/index.tsx'
import { builtInStyleEntries } from '@tests/shared/fixtures/styles.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { onRoot, part, parts } from '../../../support/hookProbes.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties } from 'react'
import type { TableColumn } from '@components/common/Table/types.ts'

type Order = { id: string; customer: string; city: string; carrier: string; total: number }

const orders: Order[] = Array.from({ length: 6 }, (_, index) => ({ id: `#${4800 + index}`, customer: `Cliente número ${index}`, city: 'São Paulo', carrier: 'Transportadora Rápida', total: 100 + index }))

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true, sticky: 'start' },
  { key: 'customer', header: 'Cliente' },
  { key: 'city', header: 'Cidade' },
  { key: 'carrier', header: 'Transportadora' },
  { key: 'total', header: 'Total', align: 'end', sticky: 'end' }
]

const variants = ['default', 'elevated', 'outlined'] as const

const wide = { '--enchase-table-element-min-width': '48rem', inlineSize: 420 } as CSSProperties

const background = (element: Element) => getComputedStyle(element).backgroundColor

afterEach(() => {
  document.documentElement.removeAttribute('style')
})

describe('Table with fixed columns inside a Card in a real browser', () => {
  const cases = builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).flatMap((mode) => variants.map((variant) => [name, style, mode, variant] as const)))

  it.each(cases)('paints the fixed cells with the background of the Card in %s, %s, %s', async (_name, style, mode, variant) => {
    renderInBrowser(
      <div style={wide}>
        <Card variant={variant} padding="0">
          <Table caption="Pedidos" columns={columns} rows={orders} getRowKey={(row) => row.id} striped selectedKeys={['#4802']} onSelectedKeysChange={() => undefined} />
        </Card>
      </div>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    const card = part('card')
    const rows = parts('table-row')
    const fixed = (index: number) => rows[index].querySelector('[data-sticky="start"]') as HTMLElement

    await expect.poll(() => background(fixed(0))).toBe(background(card))

    for (const index of [0, 1, 2, 3]) expect(background(fixed(index)), `row ${index}`).toBe(background(card))

    expect(getComputedStyle(fixed(0)).backgroundImage).toBe('none')
    expect(getComputedStyle(fixed(1)).backgroundImage).toContain(background(rows[1]))
    expect(getComputedStyle(fixed(2)).backgroundImage).toContain(background(rows[2]))
    expect(background(part('table-select-header'))).toBe(background(card))
    expect(background(parts('table-header')[0])).toBe(background(card))
  })

  it('takes the hook of the table when it sits closer than the Card', async () => {
    renderInBrowser(
      <div style={wide}>
        <Card padding="0">
          <div style={{ '--enchase-table-cell-background-sticky': 'rgb(1, 2, 3)' } as CSSProperties}>
            <Table caption="Pedidos" columns={columns} rows={orders} />
          </div>
        </Card>
      </div>
    )

    expect(background(parts('table-header')[0])).toBe('rgb(1, 2, 3)')
  })

  it('leaves the Card its own background and takes a hook set on the Card itself', async () => {
    onRoot({ '--enchase-card-background-default': 'rgb(9, 8, 7)' })
    renderInBrowser(
      <div style={wide}>
        <Card padding="0">
          <Table caption="Pedidos" columns={columns} rows={orders} />
        </Card>
      </div>
    )

    expect(background(part('card'))).toBe('rgb(9, 8, 7)')
    expect(background(parts('table-header')[0])).toBe('rgb(9, 8, 7)')
  })

  it('keeps the page color for a table outside any Card', () => {
    renderInBrowser(
      <div style={wide}>
        <Table caption="Pedidos" columns={columns} rows={orders} />
      </div>
    )
    const probe = document.createElement('span')

    probe.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.append(probe)

    expect(background(parts('table-header')[0])).toBe(background(probe))
    probe.remove()
  })
})
