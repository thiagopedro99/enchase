import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Button } from '@components/common/Button/index.tsx'
import { Table } from '@components/common/Table/index.tsx'
import { useTableColumnResize } from '@components/common/TableColumnResize/useTableColumnResize.tsx'
import { enchase } from '@styles/presets/enchase.ts'
import { material2 } from '@styles/presets/material2.ts'
import { material3 } from '@styles/presets/material3.ts'
import { shadcn } from '@styles/presets/shadcn.ts'
import { workbench } from '@styles/presets/workbench.ts'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { parseComputedColor } from '../../../support/color.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { setForcedColors } from '../../../support/media.ts'
import { liftMouse, moveMouse, parkMouse, pressMouse } from '../../../support/pointer.ts'
import { frames, waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties, ReactNode } from 'react'
import type { TableColumn } from '@components/common/Table/types.ts'
import type { TableColumnWidths, TableResizeColumn, UseTableColumnResizeOptions } from '@components/common/TableColumnResize/types.ts'
import type { ThemeInput } from '@styles/theme/createTheme.ts'

type Order = { id: string; customer: string; city: string; status: string; total: number }

const orders: Order[] = Array.from({ length: 8 }, (_, index) => ({ id: `#${4800 + index}`, customer: `Cliente número ${index}`, city: 'São Paulo', status: index % 2 ? 'Pago' : 'Pendente', total: 100 + index * 7 }))

const columns: TableResizeColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true },
  { key: 'customer', header: 'Cliente' },
  { key: 'city', header: 'Cidade' },
  { key: 'status', header: 'Situação' },
  { key: 'total', header: 'Total', align: 'end', cell: (row) => `R$ ${row.total.toFixed(2)}` }
]

type Harness = Partial<Omit<UseTableColumnResizeOptions<Order>, 'columns'>> & { width?: number; tableColumns?: TableResizeColumn<Order>[]; table?: Record<string, unknown>; after?: ReactNode }

const seen: { widths: TableColumnWidths; renders: number; reset: (key?: string) => void } = { widths: {}, renders: 0, reset: () => undefined }

const Resizable = ({ width = 720, tableColumns = columns, table, after, ...options }: Harness) => {
  const resize = useTableColumnResize({ columns: tableColumns, ...options })

  seen.widths = resize.widths
  seen.reset = resize.reset
  seen.renders += 1

  return (
    <div style={{ inlineSize: width } as CSSProperties}>
      <Table caption="Pedidos" {...resize.tableProps} columns={resize.columns} rows={orders} {...table} />
      {after}
    </div>
  )
}

const root = () => document.querySelector('[data-slot="table"]') as HTMLElement

const headers = () => [...document.querySelectorAll<HTMLElement>('thead [data-slot="table-header"]')]

const handles = () => [...document.querySelectorAll<HTMLElement>('[data-slot="table-resize-handle"]')]

const rect = (element: Element) => element.getBoundingClientRect()

const widthOf = (index: number) => rect(headers()[index]).width

const widthsOfAll = () => headers().map((cell) => rect(cell).width)

const rowWidths = () => [...document.querySelectorAll<HTMLElement>('thead th')].map((cell) => rect(cell).width)

const selectorOf = (index: number) => `css=[data-slot="table-resize-handle"] >> nth=${index}`

const grab = (index: number) => pressMouse(selectorOf(index))

const dragBy = async (index: number, distance: number, steps = 6) => {
  await grab(index)

  const box = rect(handles()[index])
  const start = borderOf(index)

  await moveMouse(box.left + box.width / 2 + distance, box.top + box.height / 2, steps)

  return start
}

const dragMore = async (index: number, to: number, steps = 4) => {
  const box = rect(handles()[index])

  await moveMouse(to, box.top + box.height / 2, steps)
}

const drop = async () => {
  await liftMouse()
  await parkMouse()
  await frames(2)
}

const drag = async (index: number, distance: number) => {
  const start = await dragBy(index, distance)

  await drop()

  return start
}

const borderOf = (index: number) => (getComputedStyle(headers()[index]).direction === 'rtl' ? rect(headers()[index]).left : rect(headers()[index]).right)

const stateOf = (index: number) => handles()[index].getAttribute('data-state')

const keyboardOn = async (index: number) => {
  handles()[index].focus()
  await frames(1)
}

const paintBody = () => {
  document.body.style.backgroundColor = 'var(--enchase-color-background)'
  document.body.style.color = 'var(--enchase-color-text-primary)'
}

const backdropOf = (element: Element): string => {
  const color = getComputedStyle(element).backgroundColor

  if (parseComputedColor(color).a > 0 || !element.parentElement) return rgb(color)

  return backdropOf(element.parentElement)
}

const rgb = (value: string) => {
  const { r, g, b } = parseComputedColor(value)

  return `rgb(${r}, ${g}, ${b})`
}

afterEach(async () => {
  seen.widths = {}
  seen.renders = 0
  seen.reset = () => undefined
  document.documentElement.removeAttribute('dir')
  document.documentElement.removeAttribute('style')
  document.body.removeAttribute('style')
  window.getSelection()?.removeAllRanges()
  await parkMouse()
  await setForcedColors('none')
})

describe('useTableColumnResize with the pointer in a real browser', () => {
  it('drags the border of a column with the pointer and stores the width the browser gave', async () => {
    const onWidthsChange = vi.fn()

    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)
    await frames(2)
    const before = widthOf(1)
    const start = await dragBy(1, 90)

    expect(Math.abs(borderOf(1) - (start + 90))).toBeLessThanOrEqual(1)

    await drop()

    expect(Math.abs(borderOf(1) - (start + 90))).toBeLessThanOrEqual(1)
    expect(Math.abs(widthOf(1) - seen.widths.customer)).toBeLessThanOrEqual(1)
    expect(seen.widths.customer).toBeGreaterThan(before + 85)
    expect(onWidthsChange).toHaveBeenCalledTimes(1)
    expect(onWidthsChange).toHaveBeenCalledWith(seen.widths)
    expect(Object.keys(seen.widths).sort()).toEqual(['city', 'customer', 'id', 'status', 'total'])
  })

  it('leaves the columns that already have a width where they were', async () => {
    renderInBrowser(<Resizable defaultWidths={{ id: 120, customer: 200, city: 150 }} />)
    await frames(2)
    const before = widthsOfAll()

    await drag(1, 100)

    const after = widthsOfAll()

    expect(Math.abs(after[0] - before[0])).toBeLessThanOrEqual(1)
    expect(Math.abs(after[2] - before[2])).toBeLessThanOrEqual(1)
    expect(Math.abs(after[1] - before[1] - 100)).toBeLessThanOrEqual(1)

    await drag(2, -40)

    const last = widthsOfAll()

    expect(Math.abs(last[0] - after[0])).toBeLessThanOrEqual(1)
    expect(Math.abs(last[1] - after[1])).toBeLessThanOrEqual(1)
    expect(Math.abs(last[2] - after[2] + 40)).toBeLessThanOrEqual(1)
    expect(Object.keys(seen.widths).sort()).toEqual(['city', 'customer', 'id', 'status', 'total'])
  })

  it('gives a width to every column on the first resize, the width that each one had', async () => {
    renderInBrowser(<Resizable />)
    await frames(2)
    const before = widthsOfAll()

    await drag(2, 60)

    expect(Object.keys(seen.widths)).toEqual(['id', 'customer', 'city', 'status', 'total'])
    expect(headers().map((cell) => cell.style.inlineSize)).toEqual(Object.values(seen.widths).map((width) => `${width}px`))
    widthsOfAll().forEach((width, index) => expect(Math.abs(width - before[index] - (index === 2 ? 60 : 0))).toBeLessThanOrEqual(1))
  })

  it('follows the pointer when the table grows past the box, which then scrolls inside the root', async () => {
    renderInBrowser(<Resizable width={520} defaultWidths={{ id: 100, customer: 160 }} />)
    await frames(2)

    const start = await dragBy(1, 220)

    expect(Math.abs(borderOf(1) - (start + 220))).toBeLessThanOrEqual(1)

    await drop()

    expect(root().scrollWidth).toBeGreaterThan(root().clientWidth)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
    expect(Math.abs(widthOf(1) - seen.widths.customer)).toBeLessThanOrEqual(1)
    expect(Math.abs(widthOf(0) - 100)).toBeLessThanOrEqual(1)
    expect(Math.abs(rect(root()).width - 520)).toBeLessThanOrEqual(1)
  })

  it('follows the pointer in a column that has automatic columns before it', async () => {
    renderInBrowser(<Resizable width={900} />)
    await frames(2)

    const start = await dragBy(3, 80)

    expect(Math.abs(borderOf(3) - (start + 80))).toBeLessThanOrEqual(1)

    await dragMore(3, start + 40, 6)

    expect(Math.abs(borderOf(3) - (start + 40))).toBeLessThanOrEqual(1)

    await drop()

    expect(Math.abs(widthOf(3) - seen.widths.status)).toBeLessThanOrEqual(1)
  })

  it('stores the floor that the content gives when the column cannot get as narrow as the pointer', async () => {
    renderInBrowser(<Resizable width={900} defaultWidths={{ customer: 240 }} tableColumns={columns.map((column) => (column.key === 'customer' ? { ...column, cell: () => 'Transportadorainternacional' } : column))} />)
    await frames(2)

    await drag(1, -400)
    await frames(2)

    const real = widthOf(1)
    const state = JSON.stringify({ real, stored: seen.widths, row: rowWidths(), now: handles()[1].getAttribute('aria-valuenow') })

    expect(real, state).toBeGreaterThan(64)
    expect(Math.abs(real - seen.widths.customer), state).toBeLessThanOrEqual(1)
    expect(handles()[1].getAttribute('aria-valuenow'), state).toBe(String(Math.round(real)))
  })

  it('keeps a column at its width when the box gets narrower than all the widths together', async () => {
    renderInBrowser(<Resizable width={360} defaultWidths={{ id: 150, customer: 200, city: 150 }} />)
    await frames(2)

    expect(Math.abs(widthOf(0) - 150)).toBeLessThanOrEqual(1)
    expect(Math.abs(widthOf(1) - 200)).toBeLessThanOrEqual(1)
    expect(Math.abs(widthOf(2) - 150)).toBeLessThanOrEqual(1)
    expect(root().scrollWidth).toBeGreaterThan(root().clientWidth)
  })

  it('does not stretch the columns that have a width when every column has one', async () => {
    renderInBrowser(<Resizable width={900} defaultWidths={{ id: 100, customer: 150, city: 120, status: 120, total: 110 }} />)
    await frames(2)

    expect(widthsOfAll().map(Math.round)).toEqual([100, 150, 120, 120, 110])
  })

  it('does not render the table again on every move of the pointer', async () => {
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} />)
    await frames(2)
    const before = seen.renders

    await dragBy(1, 60, 12)
    await frames(2)

    expect(seen.renders).toBe(before)

    await drop()

    expect(seen.renders).toBeLessThanOrEqual(before + 3)
  })

  it('marks the root while it drags, shows the resize cursor and does not select the text', async () => {
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} />)
    await frames(2)

    expect(root().hasAttribute('data-resizing')).toBe(false)
    expect(getComputedStyle(handles()[1]).cursor).toBe('col-resize')
    expect(getComputedStyle(handles()[1]).touchAction).toBe('none')

    await dragBy(1, 80)

    expect(root().getAttribute('data-resizing')).toBe('drag')
    expect(stateOf(1)).toBe('active')
    expect(getComputedStyle(root()).userSelect).toBe('none')
    expect(getComputedStyle(document.querySelector('[data-slot="table-cell"]') as Element).cursor).toBe('col-resize')

    await drop()

    expect(root().hasAttribute('data-resizing')).toBe(false)
    expect(stateOf(1)).toBeNull()
    expect(window.getSelection()?.toString()).toBe('')
  })

  it('cancels a drag on Escape and goes back to the width it had', async () => {
    const onWidthsChange = vi.fn()

    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)
    await frames(2)
    const before = widthsOfAll()

    await dragBy(1, 120)

    expect(widthOf(1)).toBeGreaterThan(before[1] + 100)

    await userEvent.keyboard('{Escape}')
    await drop()

    expect(widthsOfAll().map(Math.round)).toEqual(before.map(Math.round))
    expect(onWidthsChange).not.toHaveBeenCalled()
    expect(root().hasAttribute('data-resizing')).toBe(false)
    expect(handles()[1].style.minInlineSize).toBe('')
  })

  it('resets a column with a double click', async () => {
    const onWidthsChange = vi.fn()

    renderInBrowser(<Resizable defaultWidths={{ customer: 300, city: 140 }} onWidthsChange={onWidthsChange} />)
    await frames(2)

    await userEvent.dblClick(handles()[1])
    await frames(2)

    expect(seen.widths).toEqual({ city: 140 })
    expect(headers()[1].style.inlineSize).toBe('')
    expect(onWidthsChange).toHaveBeenLastCalledWith({ city: 140 })
  })

  it('resizes with two clicks: one on the handle, then one anywhere in the table', async () => {
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} />)
    await frames(2)

    await userEvent.click(handles()[1])
    await frames(2)

    const start = borderOf(1)

    expect(stateOf(1)).toBe('active')
    expect(root().getAttribute('data-resizing')).toBe('pick')
    expect(handles()[1].getAttribute('aria-describedby')).toBeTruthy()
    expect(document.getElementById(handles()[1].getAttribute('aria-describedby') as string)?.textContent).toContain('Clique ou toque')
    expect(widthOf(1)).toBeCloseTo(200, 0)

    await userEvent.click(document.querySelectorAll<HTMLElement>('[data-slot="table-row"]')[2], { position: { x: Math.round(start + 70 - rect(document.querySelectorAll('[data-slot="table-row"]')[2]).left), y: 8 } })
    await frames(2)

    expect(Math.abs(borderOf(1) - (start + 70))).toBeLessThanOrEqual(1)
    expect(stateOf(1)).toBeNull()
    expect(root().hasAttribute('data-resizing')).toBe(false)
    expect(Math.abs(widthOf(1) - seen.widths.customer)).toBeLessThanOrEqual(1)
  })

  it('does not activate what is under the second click of the two clicks', async () => {
    const onSortChange = vi.fn()
    const sortable = columns.map((column) => ({ ...column, sortable: true }))

    renderInBrowser(<Resizable tableColumns={sortable} table={{ onSortChange }} defaultWidths={{ customer: 200 }} />)
    await frames(2)
    const start = borderOf(1)

    await userEvent.click(handles()[1])
    await userEvent.click(page.getByRole('button', { name: 'Cidade' }))
    await frames(2)

    expect(onSortChange).not.toHaveBeenCalled()
    expect(borderOf(1)).toBeGreaterThan(start)
    expect(stateOf(1)).toBeNull()

    await userEvent.click(page.getByRole('button', { name: 'Cidade' }))

    expect(onSortChange).toHaveBeenCalledTimes(1)
  })

  it('leaves the two clicks with Escape, with a click outside the table, and with a click on the handle again', async () => {
    const onWidthsChange = vi.fn()

    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} after={<Button>Fora</Button>} />)
    await frames(2)

    await userEvent.click(handles()[1])
    expect(stateOf(1)).toBe('active')
    await userEvent.keyboard('{Escape}')
    expect(stateOf(1)).toBeNull()

    await userEvent.click(handles()[1])
    expect(stateOf(1)).toBe('active')
    await userEvent.click(page.getByRole('button', { name: 'Fora' }))
    expect(stateOf(1)).toBeNull()

    await userEvent.click(handles()[1])
    expect(stateOf(1)).toBe('active')
    await userEvent.click(handles()[1])
    expect(stateOf(1)).toBeNull()

    expect(onWidthsChange).not.toHaveBeenCalled()
    expect(Math.abs(widthOf(1) - 200)).toBeLessThanOrEqual(1)
  })

  it('has a hit area of at least 24 px, centered on the border, that does not cover the sort button', async () => {
    const sortable = columns.map((column) => ({ ...column, sortable: true }))

    renderInBrowser(<Resizable tableColumns={sortable} width={900} />)
    await frames(2)
    const box = rect(handles()[1])
    const button = rect(headers()[1].querySelector('[data-slot="table-sort"]') as Element)

    expect(box.width).toBeGreaterThanOrEqual(24)
    expect(Math.abs(box.left + box.width / 2 - borderOf(1))).toBeLessThanOrEqual(1)
    expect(box.height).toBeGreaterThanOrEqual(rect(headers()[1]).height - 1)
    expect(button.right).toBeLessThanOrEqual(box.left + 0.5)
  })

  it('works with fixed columns at both ends, a sticky header and the fixed offsets that follow', async () => {
    const fixed = columns.map((column, index) => ({ ...column, sticky: index === 0 ? ('start' as const) : index === columns.length - 1 ? ('end' as const) : undefined }))

    renderInBrowser(<Resizable tableColumns={fixed} width={560} defaultWidths={{ id: 100, customer: 200, city: 200, status: 200 }} table={{ stickyHeader: true, style: { maxBlockSize: 220 } }} />)
    await frames(2)

    const start = await dragBy(0, 60)

    expect(Math.abs(borderOf(0) - (start + 60))).toBeLessThanOrEqual(1)

    await drop()

    expect(Math.abs(widthOf(0) - seen.widths.id)).toBeLessThanOrEqual(1)
    expect(Math.abs(parseFloat(getComputedStyle(root()).getPropertyValue('--table-sticky-start-size')) - widthOf(0))).toBeLessThanOrEqual(1)

    root().scrollLeft = 120
    await frames(2)

    await grab(4)

    const last = rect(headers()[4]).left
    const box = rect(handles()[4])

    expect(Math.abs(box.left - last)).toBeLessThanOrEqual(1)

    await moveMouse(box.left + box.width / 2 - 30, box.top + box.height / 2, 5)

    expect(Math.abs(rect(headers()[4]).left - (last - 30))).toBeLessThanOrEqual(1)
    expect(Math.abs(rect(headers()[4]).right - rect(root()).right)).toBeLessThanOrEqual(2)

    await drop()

    expect(Math.abs(widthOf(4) - seen.widths.total)).toBeLessThanOrEqual(1)
    expect(Math.abs(parseFloat(getComputedStyle(root()).getPropertyValue('--table-sticky-end-size')) - widthOf(4))).toBeLessThanOrEqual(1)
  })

  it('works with the selection and the rows that open, and names the handles after the columns of the data', async () => {
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} table={{ selectedKeys: [], onSelectedKeysChange: () => undefined, renderExpandedRow: () => 'Detalhe' }} />)
    await frames(2)

    const leading = headers().length - 5
    const start = await dragBy(1, 50)

    expect(handles()).toHaveLength(5)
    expect(Math.abs(borderOf(leading + 1) - (start + 50))).toBeLessThanOrEqual(1)

    await drop()

    expect(seen.widths.customer).toBeGreaterThan(200)
  })

  it('mirrors in right-to-left text: the handle is on the end border and dragging towards the start narrows the column', async () => {
    document.documentElement.setAttribute('dir', 'rtl')
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} />, 'never')
    await frames(2)
    const box = rect(handles()[1])

    expect(Math.abs(box.left + box.width / 2 - rect(headers()[1]).left)).toBeLessThanOrEqual(1)

    const start = await dragBy(1, -70)

    expect(Math.abs(borderOf(1) - (start - 70))).toBeLessThanOrEqual(1)

    await drop()

    expect(Math.abs(borderOf(1) - (start - 70))).toBeLessThanOrEqual(1)
    expect(Math.abs(widthOf(1) - seen.widths.customer)).toBeLessThanOrEqual(1)

    const again = await drag(1, 40)

    expect(Math.abs(borderOf(1) - (again + 40))).toBeLessThanOrEqual(1)
  })

  it('fits a box of 320 px without a sideways scroll on the page', async () => {
    renderInBrowser(<Resizable width={320} defaultWidths={{ customer: 180 }} />)
    await frames(2)

    const start = await dragBy(1, 60)

    expect(Math.abs(borderOf(1) - (start + 60))).toBeLessThanOrEqual(1)

    await drop()

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
    expect(root().scrollWidth).toBeGreaterThan(root().clientWidth)
  })
})

describe('useTableColumnResize with the keyboard in a real browser', () => {
  it('is a vertical separator in the tab order with the width as its value and the limits of the column', async () => {
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} tableColumns={columns.map((column) => (column.key === 'customer' ? { ...column, minWidth: 100, maxWidth: 400 } : column))} />)
    await frames(2)
    const handle = handles()[1]

    expect(handle.getAttribute('role')).toBe('separator')
    expect(handle.getAttribute('aria-orientation')).toBe('vertical')
    expect(handle.getAttribute('tabindex')).toBe('0')
    expect(handle.getAttribute('aria-valuenow')).toBe(String(Math.round(widthOf(1))))
    expect(handle.getAttribute('aria-valuemin')).toBe('100')
    expect(handle.getAttribute('aria-valuemax')).toBe('400')
    expect(handles()[0].hasAttribute('aria-valuemax')).toBe(false)
    expect(handles()[0].getAttribute('aria-valuemin')).toBe('64')

    await userEvent.tab()

    expect(document.activeElement).toBe(handles()[0])
  })

  it('widens and narrows by 16 px, by 64 px with Shift, goes to the limits with Home and End and resets with Enter', async () => {
    const onWidthsChange = vi.fn()

    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} width={1000} tableColumns={columns.map((column) => (column.key === 'customer' ? { ...column, minWidth: 120, maxWidth: 420 } : column))} />)
    await frames(2)
    await keyboardOn(1)

    await userEvent.keyboard('{ArrowRight}')
    expect(seen.widths.customer).toBe(216)
    expect(Math.abs(widthOf(1) - 216)).toBeLessThanOrEqual(1)

    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect(seen.widths.customer).toBe(280)

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(seen.widths.customer).toBe(248)
    expect(onWidthsChange).toHaveBeenCalledTimes(4)

    await userEvent.keyboard('{End}')
    expect(seen.widths.customer).toBe(420)

    await userEvent.keyboard('{Home}')
    expect(seen.widths.customer).toBeGreaterThanOrEqual(120)
    expect(Math.abs(widthOf(1) - seen.widths.customer)).toBeLessThanOrEqual(1)

    await userEvent.keyboard('{Enter}')
    expect(seen.widths.customer).toBeUndefined()
    expect(headers()[1].style.inlineSize).toBe('')
    expect(document.activeElement).toBe(handles()[1])
  })

  it('swaps the arrows in right-to-left text', async () => {
    document.documentElement.setAttribute('dir', 'rtl')
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} />)
    await frames(2)
    await keyboardOn(1)

    await userEvent.keyboard('{ArrowLeft}')
    expect(seen.widths.customer).toBe(216)

    await userEvent.keyboard('{ArrowRight}')
    expect(seen.widths.customer).toBe(200)
  })

  it('does not resize a column that has resizable false, and keeps the width that it was given', async () => {
    renderInBrowser(<Resizable defaultWidths={{ id: 120 }} tableColumns={columns.map((column) => (column.key === 'id' ? { ...column, resizable: false } : column))} />)
    await frames(2)

    expect(handles()).toHaveLength(4)
    expect(Math.abs(widthOf(0) - 120)).toBeLessThanOrEqual(1)
  })

  it('does not draw the ring of the focus after a press of the pointer, and draws it again with a key', async () => {
    renderInBrowser(<Resizable defaultWidths={{ customer: 200 }} />)
    await frames(2)

    await userEvent.click(handles()[1])
    await waitForSettled(() => handles()[1])

    expect(document.activeElement).toBe(handles()[1])
    expect(getComputedStyle(handles()[1]).outlineStyle).toBe('none')

    await userEvent.keyboard('{ArrowRight}')

    expect(getComputedStyle(handles()[1]).outlineStyle).toBe('solid')
  })

  it('shows a visible outline when the handle takes the focus from the keyboard', async () => {
    renderInBrowser(<Resizable />)
    await frames(2)
    await userEvent.tab()
    await waitForSettled(() => handles()[0])

    const style = getComputedStyle(handles()[0])

    expect(style.outlineStyle).toBe('solid')
    expect(parseFloat(style.outlineWidth)).toBeGreaterThan(0)
    expect(parseFloat(getComputedStyle(handles()[0], '::after').opacity)).toBe(1)
  })
})

describe('the handle of useTableColumnResize is visible and readable', () => {
  const styles = { enchase, material2, material3, shadcn, workbench }

  it.each(Object.entries(styles).flatMap(([name, style]) => (['light', 'dark'] as const).map((mode) => [name, mode, style] as const)))('draws the line of the focus and of the active handle with 3:1 over the header in the %s style, %s', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(<Resizable />, 'never', mode, { style } as ThemeInput)
    await waitForSettled(() => document.body)
    await userEvent.tab()
    await frames(2)

    const header = backdropOf(headers()[0])
    const focused = rgb(getComputedStyle(handles()[0], '::after').borderInlineStartColor)

    expect(parseFloat(getComputedStyle(handles()[0], '::after').borderInlineStartWidth)).toBeGreaterThan(0)
    expect(contrastRatio(focused, header)).toBeGreaterThanOrEqual(3)

    await userEvent.click(handles()[0])
    await frames(2)

    expect(stateOf(0)).toBe('active')
    expect(contrastRatio(rgb(getComputedStyle(handles()[0], '::after').borderInlineStartColor), header)).toBeGreaterThanOrEqual(3)
  })

  it('keeps a line to see in forced colors, at rest and in focus', async () => {
    await setForcedColors('active')
    renderInBrowser(<Resizable />)
    await frames(2)

    for (const pseudo of ['::before', '::after'] as const) {
      const style = getComputedStyle(handles()[0], pseudo)

      expect(style.borderInlineStartStyle).toBe('solid')
      expect(parseFloat(style.borderInlineStartWidth)).toBeGreaterThan(0)
      expect(style.borderInlineStartColor).not.toBe('rgba(0, 0, 0, 0)')
    }
  })

  it.each(['light', 'dark'] as const)('has no accessibility violations in the %s theme, with the handle at rest, in focus and active, with sorting and a sticky header', async (mode) => {
    paintBody()
    renderInBrowser(
      <main>
        <Resizable tableColumns={columns.map((column) => ({ ...column, sortable: true }))} defaultWidths={{ customer: 220 }} table={{ stickyHeader: true, bordered: true, sort: { key: 'customer', direction: 'ascending' }, style: { maxBlockSize: 260 } }} after={<Button>Fora</Button>} />
      </main>,
      'never',
      mode
    )
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])

    await userEvent.tab()
    await userEvent.tab()
    await frames(2)

    expect(await accessibilityViolations(document.body)).toEqual([])

    await userEvent.click(handles()[1])
    await frames(2)

    expect(stateOf(1)).toBe('active')
    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})

describe('the name of the handle of useTableColumnResize', () => {
  it('reads the action and then the header of the column, also when the header is a node', async () => {
    const node: TableColumn<Order> = { key: 'total', header: <>Total <small>(R$)</small></>, align: 'end' }

    renderInBrowser(<Resizable tableColumns={[columns[0], node]} />)
    await frames(2)

    expect(page.getByRole('separator', { name: 'Redimensionar coluna Pedido' }).elements()).toHaveLength(1)
    expect(page.getByRole('separator', { name: 'Redimensionar coluna Total (R$)' }).elements()).toHaveLength(1)
  })

  it('reads in English when the locale is English', async () => {
    const { default: UIProvider } = await import('@components/uiProvider/index.tsx')
    const { en } = await import('@locales/en.ts')
    const { render } = await import('@testing-library/react')

    render(
      <UIProvider locale={en} motion={{ mode: 'never' }}>
        <Resizable />
      </UIProvider>
    )
    await frames(2)

    expect(page.getByRole('separator', { name: 'Resize column Pedido' }).elements()).toHaveLength(1)
  })
})

describe('useTableColumnResize freezes the other columns on the first interaction', () => {
  const variants = {
    plain: {},
    'with the selection and the rows that open': { table: { selectedKeys: [], onSelectedKeysChange: () => undefined, renderExpandedRow: () => 'Detalhe' } },
    'with fixed columns': { tableColumns: columns.map((column, index) => ({ ...column, sticky: index === 0 ? ('start' as const) : index === columns.length - 1 ? ('end' as const) : undefined })) },
    'with everything': {
      tableColumns: columns.map((column, index) => ({ ...column, sticky: index === 0 ? ('start' as const) : undefined })),
      table: { selectedKeys: [], onSelectedKeysChange: () => undefined, renderExpandedRow: () => 'Detalhe', stickyHeader: true }
    }
  } satisfies Record<string, Harness>

  const cases = Object.entries(variants).flatMap(([name, variant]) => (['ltr', 'rtl'] as const).map((dir) => [name, variant, dir] as const))

  const expectOthersStill = (before: number[], dragged: number, change: number) => {
    rowWidths().forEach((width, index) => expect(Math.abs(width - before[index] - (index === dragged ? change : 0)), `column ${index}: ${before.map(Math.round)} to ${rowWidths().map(Math.round)}`).toBeLessThanOrEqual(1))
  }

  it.each(cases)('keeps every column where it was, %s, in %s: the pointer moves only the column that it drags', async (_name, variant, dir) => {
    document.documentElement.setAttribute('dir', dir)
    const sign = dir === 'rtl' ? -1 : 1

    renderInBrowser(<Resizable width={1000} {...variant} />)
    await frames(2)

    const index = 1
    const leading = rowWidths().length - columns.length
    const before = rowWidths()

    await dragBy(index, sign * 120)
    expectOthersStill(before, leading + index, 120)
    await drop()
    expectOthersStill(before, leading + index, 120)
    expect(Object.keys(seen.widths)).toEqual(columns.map((column) => column.key))

    const afterFirst = rowWidths()

    await dragBy(index, sign * -60 - sign * 0)
    await drop()
    expectOthersStill(afterFirst, leading + index, -60)
  })

  it('stays the same with a step of the keyboard, which widens only its column by 16 px', async () => {
    renderInBrowser(<Resizable width={1000} {...variants['with the selection and the rows that open']} />)
    await frames(2)

    const leading = rowWidths().length - columns.length
    const before = rowWidths()

    await keyboardOn(1)
    await userEvent.keyboard('{ArrowRight}')

    expectOthersStill(before, leading + 1, 16)
    expect(Object.keys(seen.widths)).toEqual(columns.map((column) => column.key))

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')

    expectOthersStill(before, leading + 1, -16)
  })

  it('stays the same with the two clicks, and the click that picks the border does not move another column', async () => {
    renderInBrowser(<Resizable width={1000} {...variants.plain} />)
    await frames(2)
    const before = rowWidths()
    const row = document.querySelectorAll<HTMLElement>('[data-slot="table-row"]')[2]

    await userEvent.click(handles()[1])
    await frames(2)

    const target = borderOf(1) + 120

    await userEvent.click(row, { position: { x: Math.round(target - rect(row).left), y: 8 } })
    await frames(2)

    expectOthersStill(before, 1, 120)
  })

  it('does not stretch any column, the selection and the rows that open ones included, when the table gets smaller than the box', async () => {
    renderInBrowser(<Resizable width={1000} {...variants['with the selection and the rows that open']} />)
    await frames(2)
    const before = rowWidths()

    await drag(1, -60)

    expectOthersStill(before, before.length - columns.length + 1, -60)
    expect(rect(document.querySelector('table') as Element).width).toBeLessThan(root().clientWidth - 40)
  })

  it('does not stretch the columns to fill the box when the table gets smaller than it', async () => {
    renderInBrowser(<Resizable width={1000} />)
    await frames(2)

    expect(Math.abs(rect(document.querySelector('table') as Element).width - root().clientWidth)).toBeLessThanOrEqual(1)

    await drag(1, -60)

    const table = rect(document.querySelector('table') as Element).width
    const sum = rowWidths().reduce((total, width) => total + width, 0)

    expect(Math.abs(table - sum)).toBeLessThanOrEqual(3)
    expect(table).toBeLessThan(rect(root()).width - 40)
  })

  it('ignores the minimum width that the app asks of the table once every column has a width', async () => {
    renderInBrowser(<Resizable width={1000} table={{ style: { '--enchase-table-element-min-width': '60rem' } }} />)
    await frames(2)

    expect(rect(document.querySelector('table') as Element).width).toBeGreaterThanOrEqual(959)

    await drag(1, -60)

    const table = rect(document.querySelector('table') as Element).width
    const sum = rowWidths().reduce((total, width) => total + width, 0)

    expect(Math.abs(table - sum)).toBeLessThanOrEqual(3)
    expect(table).toBeLessThan(950)
  })

  it('goes back to filling the box after reset(), and reset(key) leaves the other widths alone', async () => {
    renderInBrowser(<Resizable width={1000} />)
    await frames(2)
    await drag(1, -60)

    const widths = rowWidths()

    await keyboardOn(2)
    await userEvent.keyboard('{Enter}')
    await frames(2)

    expect(Object.keys(seen.widths)).toEqual(['id', 'customer', 'status', 'total'])
    expect(Math.abs(widthOf(0) - widths[0])).toBeLessThanOrEqual(1)
    expect(Math.abs(widthOf(1) - widths[1])).toBeLessThanOrEqual(1)
    expect(Math.abs(rect(document.querySelector('table') as Element).width - 1000)).toBeLessThanOrEqual(3)

    seen.reset()
    await frames(2)

    expect(seen.widths).toEqual({})
    expect(Math.abs(rect(document.querySelector('table') as Element).width - 1000)).toBeLessThanOrEqual(3)
    expect(headers().map((cell) => cell.style.inlineSize)).toEqual(['', '', '', '', ''])
  })

  it('restores the columns that were frozen only for the gesture when Escape cancels it', async () => {
    renderInBrowser(<Resizable width={1000} />)
    await frames(2)
    const before = rowWidths()

    await dragBy(1, 120)
    await userEvent.keyboard('{Escape}')
    await drop()

    expect(headers().map((cell) => cell.style.inlineSize)).toEqual(['', '', '', '', ''])
    expect(headers().map((cell) => cell.style.minInlineSize)).toEqual(['', '', '', '', ''])
    expect(document.querySelector('table')?.style.inlineSize).toBe('')
    expect(seen.widths).toEqual({})
    rowWidths().forEach((width, index) => expect(Math.abs(width - before[index])).toBeLessThanOrEqual(1))
  })
})
