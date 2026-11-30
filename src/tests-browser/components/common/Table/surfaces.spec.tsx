import { afterEach, describe, expect, it } from 'vitest'

import { Drawer } from '@components/common/Drawer/index.tsx'
import { Modal } from '@components/common/Modal/index.tsx'
import { Popover } from '@components/common/Popover/index.tsx'
import { Table } from '@components/common/Table/index.tsx'
import { builtInStyleEntries } from '@tests/shared/fixtures/styles.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { onRoot, part, parts } from '../../../support/hookProbes.ts'
import { waitForSettled } from '../../../support/settle.ts'

import type { ReactElement } from 'react'
import type { TableColumn } from '@components/common/Table/types.ts'

type Order = { id: string; customer: string; city: string; total: number }

const orders: Order[] = Array.from({ length: 4 }, (_, index) => ({ id: `#${4800 + index}`, customer: `Cliente número ${index}`, city: 'São Paulo', total: 100 + index }))

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true, sticky: 'start' },
  { key: 'customer', header: 'Cliente' },
  { key: 'city', header: 'Cidade' },
  { key: 'total', header: 'Total', align: 'end', sticky: 'end' }
]

const table = <Table caption="Pedidos" columns={columns} rows={orders} getRowKey={(row) => row.id} striped selectedKeys={['#4802']} onSelectedKeysChange={() => undefined} />

const noop = () => undefined

const surfaces: Record<string, [ReactElement, string]> = {
  modal: [<Modal open onClose={noop} title="Pedidos">{table}</Modal>, 'modal-panel'],
  drawer: [<Drawer open onClose={noop} title="Pedidos">{table}</Drawer>, 'drawer-panel'],
  popover: [<Popover defaultOpen content={table}><button type="button">Abrir</button></Popover>, 'popover-content']
}

const background = (element: Element) => getComputedStyle(element).backgroundColor

afterEach(() => {
  document.documentElement.removeAttribute('style')
})

describe('Table with fixed columns inside Modal, Drawer and Popover in a real browser', () => {
  const cases = builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).flatMap((mode) => Object.keys(surfaces).map((surface) => [name, style, mode, surface] as const)))

  it.each(cases)('paints the fixed cells with the background of the panel in %s, %s, %s', async (_name, style, mode, surface) => {
    const [ui, slot] = surfaces[surface]

    renderInBrowser(ui, 'never', mode, { style })
    await waitForSettled(() => document.body)
    const panel = part(slot)
    const fixed = (index: number) => parts('table-row')[index].querySelector('[data-sticky="start"]') as HTMLElement

    await expect.poll(() => background(fixed(0))).toBe(background(panel))

    for (const index of [0, 1, 2, 3]) expect(background(fixed(index)), `row ${index}`).toBe(background(panel))

    expect(getComputedStyle(fixed(2)).backgroundImage).toContain(background(parts('table-row')[2]))
    expect(background(part('table-select-header'))).toBe(background(panel))
    expect(background(parts('table-header')[0])).toBe(background(panel))
  })

  it.each([
    ['modal', '--enchase-modal-panel-background'],
    ['drawer', '--enchase-drawer-panel-background'],
    ['popover', '--enchase-popover-content-background']
  ])('follows the hook of the %s panel', async (surface, hook) => {
    onRoot({ [hook]: 'rgb(9, 8, 7)' })
    const [ui, slot] = surfaces[surface]

    renderInBrowser(ui)
    await waitForSettled(() => document.body)

    expect(background(part(slot))).toBe('rgb(9, 8, 7)')
    expect(background(parts('table-header')[0])).toBe('rgb(9, 8, 7)')
  })
})
