import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { Table } from '@components/common/Table/index.tsx'
import { useTableColumnResize } from '@components/common/TableColumnResize/useTableColumnResize.tsx'
import { useTableVirtualRows } from '@components/common/TableVirtualRows/useTableVirtualRows.ts'
import { enchase } from '@styles/presets/enchase.ts'
import { material2 } from '@styles/presets/material2.ts'
import { material3 } from '@styles/presets/material3.ts'
import { shadcn } from '@styles/presets/shadcn.ts'
import { workbench } from '@styles/presets/workbench.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { part, parts } from '../../../support/hookProbes.ts'
import { liftMouse, moveMouse, parkMouse, pressMouse } from '../../../support/pointer.ts'
import { frames, waitForSettled } from '../../../support/settle.ts'
import { Demo } from './support.tsx'
import { blankPoints, brief, columns, dataRows, indexes, items, makeItems, maxScroll, rect, root, rootBand, rowIndexOf, seen, variedItems, waitFrames } from './probes.tsx'

import type { TableResizeColumn } from '@components/common/TableColumnResize/types.ts'
import type { ThemeInput } from '@styles/theme/createTheme.ts'
import type { Item } from './probes.tsx'

afterEach(async () => {
  seen.virtual = undefined
  seen.renders = 0
  seen.selected = []
  seen.setRows = () => undefined
  document.body.removeAttribute('style')
  await parkMouse()
})

const scrollTo = async (top: number) => {
  root().scrollTop = top
  await waitFrames(2)
}

const resizeColumns: TableResizeColumn<Item>[] = [
  { key: 'id', header: 'Id', rowHeader: true },
  { key: 'name', header: 'Nome' },
  { key: 'value', header: 'Valor', align: 'end' }
]

const Both = ({ defaultWidths }: { defaultWidths?: Record<string, number> }) => {
  const resize = useTableColumnResize({ columns: resizeColumns, defaultWidths })
  const virtual = useTableVirtualRows({ rows: items, getRowKey: (row) => row.id, style: { maxBlockSize: 480 } })

  return <Table caption="Linhas" stickyHeader {...resize.tableProps} {...virtual.tableProps} columns={resize.columns} />
}

const widths = () => parts('table-header').map((cell) => rect(cell).width)

const handles = () => parts('table-resize-handle')

describe('useTableVirtualRows and useTableColumnResize on the same table', () => {
  it('draws the widths of the columns as they are, from the top to the end of the list', async () => {
    renderInBrowser(<Both defaultWidths={{ id: 120, name: 300, value: 140 }} />)
    await waitFrames(3)

    const top = widths()

    await scrollTo(150000)
    await scrollTo(maxScroll(root()))

    const end = widths()

    expect(top.map(Math.round), brief({ top })).toEqual([120, 300, 140])
    end.forEach((width, index) => expect(Math.abs(width - top[index]), brief({ top, end })).toBeLessThanOrEqual(1))
    expect(getComputedStyle(document.querySelector('table') as Element).tableLayout).toBe('fixed')
    expect(Math.abs(rect(document.querySelector('table') as Element).width - 560), brief({ table: rect(document.querySelector('table') as Element).width })).toBeLessThanOrEqual(1.5)
    expect(blankPoints(rootBand())).toEqual([])
  })

  it('resizes a column by dragging its handle, keeps the others where they were, and keeps the widths while the rows scroll', async () => {
    renderInBrowser(<Both defaultWidths={{ id: 120, name: 300, value: 140 }} />)
    await waitFrames(3)

    const before = widths()
    const box = rect(handles()[1])

    await pressMouse('css=[data-slot="table-resize-handle"] >> nth=1')
    await moveMouse(box.left + box.width / 2 + 80, box.top + box.height / 2, 6)
    await liftMouse()
    await parkMouse()
    await frames(2)

    const after = widths()

    expect(Math.abs(after[1] - before[1] - 80), brief({ before, after })).toBeLessThanOrEqual(1.5)
    expect(Math.abs(after[0] - before[0])).toBeLessThanOrEqual(1)
    expect(Math.abs(after[2] - before[2])).toBeLessThanOrEqual(1)

    await scrollTo(150000)
    await scrollTo(maxScroll(root()))

    widths().forEach((width, index) => expect(Math.abs(width - after[index]), brief({ after, now: widths() })).toBeLessThanOrEqual(1))
    expect(Math.abs(rect(document.querySelector('table') as Element).width - after.reduce((sum, width) => sum + width, 0))).toBeLessThanOrEqual(1.5)
  })

  it('freezes the columns without a width on the first drag, and keeps the sum of the widths while the rows scroll', async () => {
    renderInBrowser(<Both />)
    await waitFrames(3)

    const box = rect(handles()[0])

    await pressMouse('css=[data-slot="table-resize-handle"] >> nth=0')
    await moveMouse(box.left + box.width / 2 + 40, box.top + box.height / 2, 6)
    await liftMouse()
    await parkMouse()
    await frames(2)

    const after = widths()

    await scrollTo(150000)
    await scrollTo(0)

    widths().forEach((width, index) => expect(Math.abs(width - after[index]), brief({ after, now: widths() })).toBeLessThanOrEqual(1))
    expect(root().getAttribute('data-column-resize')).toBe('fixed')
  })
})

describe('useTableVirtualRows and the columns of selection and detail', () => {
  const lead = (selector: string) => rect(document.querySelector(selector) as Element).width

  it.each([
    ['enchase', enchase],
    ['material2', material2],
    ['material3', material3],
    ['shadcn', shadcn],
    ['workbench', workbench]
  ])('gives the column of the boxes and the one of the buttons the width that they have without the hook, in the %s style', async (_name, style) => {
    for (const size of ['md', 'sm'] as const) {
      const table = { size, selectedKeys: [], onSelectedKeysChange: () => undefined, renderExpandedRow: () => <p>detalhe</p> }
      const plain = renderInBrowser(<Table caption="Linhas" columns={columns} rows={makeItems(20)} getRowKey={(row) => row.id} {...table} />, 'never', 'light', { style } as ThemeInput)

      await waitFrames(2)

      const natural = [lead('[data-slot="table-select-header"]'), lead('[data-slot="table-expand-header"]')]

      plain.unmount()
      renderInBrowser(<Demo rows={makeItems(20)} table={table} />, 'never', 'light', { style } as ThemeInput)
      await waitFrames(3)

      const virtual = [lead('[data-slot="table-select-header"]'), lead('[data-slot="table-expand-header"]')]

      expect(virtual.map((width, index) => Math.abs(width - natural[index])).every((difference) => difference <= 1), brief({ size, natural, virtual })).toBe(true)
      document.body.innerHTML = ''
    }
  })
})

describe('useTableVirtualRows with the options of the hook', () => {
  it('keeps virtualizing when the app passes its own style to the table, after the props of the hook', async () => {
    renderInBrowser(<Demo height={null} table={{ style: { maxBlockSize: 480 } }} />)
    await waitFrames(3)

    expect(dataRows().length).toBeLessThan(100)
    expect(root().style.getPropertyValue('--table-virtual-after')).not.toBe('')

    for (const to of [3000, 150000, maxScroll(root())]) {
      await scrollTo(to)
      await scrollTo(to)
      expect(blankPoints(rootBand()), brief({ to })).toEqual([])
    }
  })

  it('composes the ref and the style of the app with its own, through the options', async () => {
    const ref = createRef<HTMLDivElement>()

    renderInBrowser(<Demo options={{ ref, style: { maxBlockSize: 300, color: 'rgb(1, 2, 3)' } }} height={null} />)
    await waitFrames(3)

    expect(ref.current).toBe(root())
    expect(root().style.maxBlockSize).toBe('300px')
    expect(root().style.color).toBe('rgb(1, 2, 3)')
    expect(root().style.getPropertyValue('--table-virtual-before')).toBe('0px')
    expect(dataRows().length).toBeLessThan(100)
  })

  it('returns all the rows and listens to nothing with enabled false, and comes back when it is true', async () => {
    const observers = vi.spyOn(window as unknown as { ResizeObserver: typeof ResizeObserver }, 'ResizeObserver')
    const plain = renderInBrowser(<Table caption="Linhas" columns={columns} rows={makeItems(300)} stickyHeader style={{ maxBlockSize: 480 }} />)

    await waitFrames(2)

    const ofTheTable = observers.mock.calls.length

    plain.unmount()
    observers.mockClear()

    const listeners = vi.spyOn(window, 'addEventListener')

    renderInBrowser(<Demo rows={makeItems(300)} options={{ enabled: false }} />)
    await waitFrames(3)

    expect(dataRows().length).toBe(300)
    expect(root().hasAttribute('data-virtual-rows')).toBe(false)
    expect(document.querySelector('table')?.hasAttribute('aria-rowcount')).toBe(false)
    expect(root().style.getPropertyValue('--table-virtual-after')).toBe('')
    expect(listeners.mock.calls.filter(([type]) => type === 'scroll').length).toBe(0)
    expect(observers.mock.calls.length, 'only the observer of the Table itself').toBe(ofTheTable)
    expect(seen.virtual?.range).toEqual({ start: 0, end: 300 })

    listeners.mockRestore()
    observers.mockRestore()
  })

  it('draws the table with no rows, with the empty content, and does not fail', async () => {
    renderInBrowser(<Demo rows={[]} table={{ empty: 'Nada por aqui' }} />)
    await waitFrames(3)

    expect(dataRows().length).toBe(1)
    expect(part('table-empty').textContent).toBe('Nada por aqui')
    expect(document.querySelector('table')?.getAttribute('aria-rowcount')).toBe('1')
    expect(seen.virtual?.range).toEqual({ start: 0, end: 0 })
    seen.virtual?.scrollToIndex(5)
    await waitFrames(2)
  })

  it('clamps the index of scrollToIndex to the rows that exist', async () => {
    renderInBrowser(<Demo rows={variedItems} />)
    await waitFrames(3)
    seen.virtual?.scrollToIndex(99999, { align: 'end' })
    await expect.poll(() => indexes().includes(9999), { timeout: 5000 }).toBe(true)
    await waitFrames(4)

    const last = dataRows().find((row) => rowIndexOf(row) === 9999) as HTMLElement

    expect(Math.abs(rect(last).bottom - rootBand().bottom), brief({ bottom: rect(last).bottom, band: rootBand() })).toBeLessThanOrEqual(1.5)

    seen.virtual?.scrollToIndex(-4, { align: 'start' })
    await expect.poll(() => indexes()[0], { timeout: 5000 }).toBe(0)
    await waitFrames(4)

    expect(Math.abs(rect(dataRows()[0]).top - rootBand().top), brief({ top: rect(dataRows()[0]).top, band: rootBand() })).toBeLessThanOrEqual(1.5)
  })

  it('reports the window it draws in range, and scrolls to the rows with the default alignment', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)
    seen.virtual?.scrollToIndex(2500)
    await expect.poll(() => seen.virtual?.range.start ?? 0, { timeout: 5000 }).toBeGreaterThan(2400)
    await waitFrames(4)

    const range = seen.virtual?.range ?? { start: 0, end: 0 }
    const row = dataRows().find((candidate) => rowIndexOf(candidate) === 2500) as HTMLElement

    expect(range.end - range.start, brief({ range })).toBe(dataRows().length)
    expect(Math.abs(rect(row).top - rootBand().top), brief({ row: rect(row).top, band: rootBand() })).toBeLessThanOrEqual(1.5)
  })
})

describe('useTableVirtualRows and accessibility', () => {
  it.each(['light', 'dark'] as const)('has no accessibility violations in the %s theme, with selection, a detail row, stripes and a fixed column', async (mode) => {
    document.body.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.style.color = 'var(--enchase-color-text-primary)'

    renderInBrowser(
      <main>
        <Demo
          height={420}
          selectable
          tableColumns={columns.map((column, index) => (index === 0 ? { ...column, sticky: 'start' as const } : column))}
          table={{ striped: true, defaultExpandedKeys: ['r2'], renderExpandedRow: (row) => <p>{`Detalhes de ${row.id}`}</p> }}
        />
      </main>,
      'never',
      mode
    )
    await waitFrames(3)
    await waitForSettled(() => document.body)
    await scrollTo(3000)
    await waitFrames(2)

    expect(await accessibilityViolations(document.body)).toEqual([])
    expect(page.getByRole('table').element().getAttribute('aria-rowcount')).toBe('10001')
    expect(dataRows().every((row) => Number(row.getAttribute('aria-rowindex')) >= 2)).toBe(true)
  })
})
