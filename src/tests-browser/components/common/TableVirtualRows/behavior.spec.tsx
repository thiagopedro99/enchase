import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Button } from '@components/common/Button/index.tsx'
import { Table } from '@components/common/Table/index.tsx'
import { renderInBrowser } from '../../../support/harness.tsx'
import { part, parts } from '../../../support/hookProbes.ts'
import { Demo } from './support.tsx'
import { blankPoints, brief, columns, dataRows, indexes, makeItems, maxScroll, rect, root, rootBand, rowIndexOf, seen, variedItems, waitFrames } from './probes.tsx'

import type { CSSProperties } from 'react'
import type { TableColumn } from '@components/common/Table/types.ts'
import type { Item } from './probes.tsx'

afterEach(() => {
  seen.virtual = undefined
  seen.renders = 0
  seen.selected = []
  seen.setRows = () => undefined
  document.body.removeAttribute('style')
})

const scrollTo = async (top: number) => {
  root().scrollTop = top
  await waitFrames(2)
}

const wide = { maxBlockSize: 480, '--enchase-table-element-min-width': '1400px' } as CSSProperties

const rowByIndex = (index: number) => dataRows().find((row) => rowIndexOf(row) === index) as HTMLElement

describe('useTableVirtualRows with the parts of the table that stay in place', () => {
  it('keeps the header against the top of the root while the rows scroll', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)

    const tops: number[] = []

    for (const to of [4000, 150000, maxScroll(root())]) {
      await scrollTo(to)
      tops.push(Math.round(rect(parts('table-header')[0]).top - rect(root()).top - root().clientTop))
    }

    expect(tops, brief({ tops })).toEqual([0, 0, 0])
  })

  it('keeps the fixed columns against their edges while the rows and the sides scroll', async () => {
    const pinned: TableColumn<Item>[] = [
      { key: 'id', header: 'Id', rowHeader: true, width: '6rem', sticky: 'start' },
      { key: 'name', header: 'Nome', width: '30rem' },
      { key: 'value', header: 'Valor', align: 'end', width: '6rem', sticky: 'end' }
    ]

    renderInBrowser(<Demo tableColumns={pinned} options={{ style: wide }} width={700} />)
    await waitFrames(3)
    root().scrollLeft = 200
    await scrollTo(150000)
    await scrollTo(150000)

    const box = rect(root())
    const left = box.left + root().clientLeft
    const right = left + root().clientWidth
    const startCell = parts('table-row-header')[3]
    const endCell = parts('table-cell')[3 * 2 + 1]

    expect(root().scrollLeft).toBeGreaterThan(100)
    expect(Math.abs(rect(startCell).left - left), brief({ cell: rect(startCell).left, left })).toBeLessThanOrEqual(1)
    expect(Math.abs(rect(parts('table-header')[0]).left - left)).toBeLessThanOrEqual(1)
    expect(Math.abs(rect(parts('table-header')[2]).right - right), brief({ right })).toBeLessThanOrEqual(1.5)
    expect(rect(endCell).right).toBeGreaterThan(0)
    expect(blankPoints(rootBand())).toEqual([])
  })

  it('gives the row of each index the same stripe wherever it sits in the window', async () => {
    renderInBrowser(<Demo table={{ striped: true }} />)
    await waitFrames(3)

    const colors = new Map<number, string>()

    for (const to of [0, 37, 1234, 5000, 9999, 150001, 150040, 150079, 200000, 200003]) {
      await scrollTo(to)

      for (const row of dataRows()) {
        const color = getComputedStyle(row).backgroundColor
        const index = rowIndexOf(row)

        expect(colors.get(index) ?? color, brief({ index })).toBe(color)
        colors.set(index, color)
      }
    }

    const odd = new Set([...colors].filter(([index]) => index % 2 === 1).map(([, color]) => color))
    const even = new Set([...colors].filter(([index]) => index % 2 === 0).map(([, color]) => color))

    expect(colors.size).toBeGreaterThan(100)
    expect([odd.size, even.size], brief({ odd: [...odd], even: [...even] })).toEqual([1, 1])
    expect([...odd][0]).not.toBe([...even][0])
  })
})

describe('useTableVirtualRows with selection', () => {
  const checkboxOf = (index: number) => rowByIndex(index).querySelector('input') as HTMLInputElement

  it('keeps a checked row checked after it scrolls out of the window and back', async () => {
    renderInBrowser(<Demo selectable />)
    await waitFrames(3)
    await userEvent.click(parts('checkbox')[3])

    expect(seen.selected).toEqual(['r2'])

    await scrollTo(150000)

    expect(indexes().includes(2)).toBe(false)

    await scrollTo(0)

    expect(indexes().includes(2)).toBe(true)
    expect(checkboxOf(2).checked).toBe(true)
    expect(rowByIndex(2).hasAttribute('data-selected')).toBe(true)
    expect(checkboxOf(3).checked).toBe(false)
  })

  it('checks the box of the header for the 10,000 rows, and shows it mixed while only some are checked', async () => {
    renderInBrowser(<Demo selectable />)
    await waitFrames(3)

    const header = () => document.querySelector('[data-slot="table-select-header"] input') as HTMLInputElement

    expect([header().checked, header().indeterminate]).toEqual([false, false])

    await userEvent.click(parts('checkbox')[2])

    expect([header().checked, header().indeterminate]).toEqual([false, true])

    await userEvent.click(parts('checkbox')[0])

    expect(seen.selected.length).toBe(10000)
    expect(new Set(seen.selected).size).toBe(10000)
    await expect.poll(() => [header().checked, header().indeterminate]).toEqual([true, false])

    await scrollTo(150000)

    expect([header().checked, header().indeterminate]).toEqual([true, false])
    expect(dataRows().every((row) => row.hasAttribute('data-selected'))).toBe(true)

    await userEvent.click(parts('checkbox')[0])

    expect(seen.selected).toEqual([])
  })
})

describe('useTableVirtualRows with rows that open', () => {
  const detail = (row: Item) => <div style={{ blockSize: 120 }}>{`Detalhe de ${row.id}`}</div>

  it('adds the detail row to the height of its row and of the root, and keeps it open after the row goes away and back', async () => {
    renderInBrowser(<Demo table={{ renderExpandedRow: detail }} />)
    await waitFrames(3)

    const before = root().scrollHeight
    const rowBefore = rect(rowByIndex(4)).height

    await userEvent.click(parts('table-expand-toggle')[4])
    await waitFrames(3)

    const opened = parts('table-detail')[0]

    expect(opened).toBeTruthy()
    expect(Math.abs(root().scrollHeight - before - rect(opened).height), brief({ grew: root().scrollHeight - before, detail: rect(opened).height })).toBeLessThanOrEqual(1.5)
    expect(rect(opened).height).toBeGreaterThan(110)
    expect(Math.abs(rect(rowByIndex(4)).height - rowBefore + 1), 'the open row gives its bottom line to the detail').toBeLessThanOrEqual(0.5)

    await scrollTo(150000)

    expect(parts('table-detail').length).toBe(0)

    await scrollTo(0)

    expect(parts('table-detail').length).toBe(1)
    expect(parts('table-expand-toggle')[4].getAttribute('aria-expanded')).toBe('true')
    expect(Math.abs(root().scrollHeight - before - rect(parts('table-detail')[0]).height)).toBeLessThanOrEqual(1.5)
  })

  it('keeps the rows under an open row where they are when the row above them opens', async () => {
    renderInBrowser(<Demo table={{ renderExpandedRow: detail }} />)
    await waitFrames(3)
    await scrollTo(2000)

    const target = dataRows().find((row) => rect(row).top > rect(root()).top + 100) as HTMLElement
    const index = rowIndexOf(target)
    const below = rowByIndex(index + 2)
    const top = rect(below).top

    await userEvent.click(target.querySelector('[data-slot="table-expand-toggle"]') as HTMLElement)
    await waitFrames(3)

    const detailHeight = rect(parts('table-detail')[0]).height

    expect(Math.abs(rect(rowByIndex(index + 2)).top - top - detailHeight), brief({ moved: rect(rowByIndex(index + 2)).top - top, detailHeight })).toBeLessThanOrEqual(2)
    expect(blankPoints(rootBand())).toEqual([])
  })
})

describe('useTableVirtualRows and the focus', () => {
  const withButtons: TableColumn<Item>[] = [...columns.slice(0, 2), { key: 'value', header: 'Valor', cell: (row) => <Button size="sm">{`Abrir ${row.id}`}</Button> }]

  it('moves the focus to the root when the control that has it leaves the window, and does not take it back', async () => {
    renderInBrowser(<Demo tableColumns={withButtons} />)
    await waitFrames(3)

    const button = document.querySelector('button[data-slot="button"]:not([data-slot="table-expand-toggle"])') as HTMLElement

    button.focus()
    await waitFrames(3)

    expect(document.activeElement).toBe(button)

    await scrollTo(150000)
    await expect.poll(() => brief({ connected: button.isConnected, scrolled: root().scrollTop > 100000, moved: (indexes()[0] ?? 0) > 100 }), { timeout: 4000 }).toBe(brief({ connected: false, scrolled: true, moved: true }))
    expect(document.activeElement, brief({ active: document.activeElement?.tagName })).toBe(root())

    await scrollTo(0)

    expect(document.activeElement).toBe(root())
  })

  it('leaves the focus alone when the control that has it stays in the window', async () => {
    renderInBrowser(<Demo tableColumns={withButtons} />)
    await waitFrames(3)

    const button = document.querySelector('button[data-slot="button"]') as HTMLElement

    button.focus()
    await scrollTo(80)

    expect(document.activeElement).toBe(button)
  })
})

describe('useTableVirtualRows and the columns', () => {
  it('keeps the width of the columns from the top to the middle and to the end of the list, with a long word in the middle', async () => {
    const rows = makeItems(10000).map((item) => (item.value === 5000 ? { ...item, name: 'x'.repeat(220) } : item))

    renderInBrowser(<Demo rows={rows} tableColumns={[{ key: 'id', header: 'Id', rowHeader: true }, { key: 'name', header: 'Nome' }, { key: 'value', header: 'Valor', align: 'end' }]} />)
    await waitFrames(3)

    const widths = () => parts('table-header').map((cell) => rect(cell).width)
    const tableWidth = () => rect(document.querySelector('table') as Element).width
    const seenWidths: { at: string; widths: number[]; table: number }[] = []

    seenWidths.push({ at: 'top', widths: widths(), table: tableWidth() })
    seen.virtual?.scrollToIndex(5000, { align: 'center' })
    await expect.poll(() => indexes().includes(5000), { timeout: 5000 }).toBe(true)
    await waitFrames(3)
    seenWidths.push({ at: 'middle', widths: widths(), table: tableWidth() })
    await scrollTo(maxScroll(root()))
    seenWidths.push({ at: 'end', widths: widths(), table: tableWidth() })

    for (const entry of seenWidths) {
      entry.widths.forEach((width, index) => expect(Math.abs(width - seenWidths[0].widths[index]), brief(seenWidths)).toBeLessThanOrEqual(1))
      expect(Math.abs(entry.table - seenWidths[0].table), brief(seenWidths)).toBeLessThanOrEqual(1)
    }

    expect(root().scrollWidth).toBeLessThanOrEqual(root().clientWidth + 1)
  })

  it('uses the fixed layout and gives the columns without a width the same share', async () => {
    renderInBrowser(<Demo tableColumns={[{ key: 'id', header: 'Id', rowHeader: true }, { key: 'name', header: 'Nome' }, { key: 'value', header: 'Valor', align: 'end' }]} />)
    await waitFrames(3)

    const widths = parts('table-header').map((cell) => rect(cell).width)

    expect(getComputedStyle(document.querySelector('table') as Element).tableLayout).toBe('fixed')
    expect(Math.max(...widths) - Math.min(...widths), brief({ widths })).toBeLessThanOrEqual(1)
  })
})

describe('useTableVirtualRows and the size of the root', () => {
  it('draws more rows when the root grows and fewer when it shrinks, with the band covered each time', async () => {
    await page.viewport(1280, 1900)
    renderInBrowser(<Demo />)
    await waitFrames(3)

    const initial = dataRows().length

    root().style.maxBlockSize = '200px'
    await expect.poll(() => dataRows().length, { timeout: 4000 }).toBeLessThan(initial - 5)
    expect(blankPoints(rootBand())).toEqual([])

    const shrunk = dataRows().length

    root().style.maxBlockSize = '1500px'
    await expect.poll(() => dataRows().length, { timeout: 4000 }).toBeGreaterThan(shrunk + 25)
    await waitFrames(2)
    expect(blankPoints(rootBand())).toEqual([])
    expect(dataRows().length).toBeLessThan(100)
  })
})

describe('useTableVirtualRows and the rows that change', () => {
  it('keeps the measured heights of the rows that stay, and the height of the scroll follows them', async () => {
    const rows = makeItems(400, 7)
    const kept = rows.slice(0, 399)

    renderInBrowser(<Demo rows={rows} />)
    await waitFrames(3)

    for (let to = 0; to < 17000; to += 400) await scrollTo(to)

    seen.setRows(kept)
    await waitFrames(4)

    const virtualHeight = rect(part('table-body')).height

    renderInBrowser(<Table caption="Estática" columns={columns} rows={kept} getRowKey={(row) => row.id} />)

    const bodies = document.querySelectorAll('[data-slot="table-body"]')
    const staticHeight = rect(bodies[bodies.length - 1]).height

    expect(Math.abs(virtualHeight - staticHeight), brief({ virtualHeight, staticHeight })).toBeLessThanOrEqual(1.5)
  })

  it('does not leave the scroll past the end when the rows get fewer, and draws the new rows', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)
    await scrollTo(maxScroll(root()))
    await scrollTo(maxScroll(root()))

    seen.setRows(makeItems(100))
    await waitFrames(4)

    expect(root().scrollTop).toBeLessThanOrEqual(maxScroll(root()) + 1)
    expect(Math.max(...indexes())).toBe(99)
    expect(blankPoints(rootBand())).toEqual([])
    expect(document.querySelector('table')?.getAttribute('aria-rowcount')).toBe('101')
  })

  it('draws the rows that come back from the filter in the place of the old ones', async () => {
    renderInBrowser(<Demo rows={variedItems} />)
    await waitFrames(3)
    await scrollTo(30000)

    seen.setRows(variedItems.filter((item) => item.value % 2 === 0))
    await waitFrames(4)

    expect(dataRows().every((row) => Number(row.querySelector('th')?.textContent?.slice(1)) % 2 === 0)).toBe(true)
    expect(blankPoints(rootBand())).toEqual([])
    expect(document.querySelector('table')?.getAttribute('aria-rowcount')).toBe('5001')
  })
})

describe('useTableVirtualRows and the cost of scrolling', () => {
  it('handles at most one scroll per frame', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)

    const spy = vi.spyOn(window, 'requestAnimationFrame')

    for (let index = 0; index < 40; index += 1) root().dispatchEvent(new Event('scroll'))

    expect(spy.mock.calls.length, brief({ calls: spy.mock.calls.length })).toBeLessThanOrEqual(1)

    spy.mockRestore()
  })

  it('does not render the table again while the scroll stays inside the margin of the window, and renders when it leaves it', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)

    const start = seen.renders

    await scrollTo(30)
    await scrollTo(60)
    expect(seen.renders, brief({ start, now: seen.renders })).toBe(start)

    await scrollTo(3000)
    expect(seen.renders).toBeGreaterThan(start)
    expect(seen.renders - start).toBeLessThanOrEqual(3)
  })

  it('does not walk the 100,000 rows to change the window', async () => {
    const rows = makeItems(100000, 7)
    const keyOf = vi.fn((row: Item) => row.id)
    const { unmount } = renderInBrowser(<Demo rows={rows} options={{ getRowKey: keyOf }} />)

    await waitFrames(3)

    const afterMount = keyOf.mock.calls.length
    const durations: number[] = []
    const renders = seen.renders

    for (let step = 1; step <= 30; step += 1) {
      const started = performance.now()

      root().scrollTop = step * 9000
      await waitFrames(1)
      durations.push(performance.now() - started)
    }

    await waitFrames(3)
    durations.sort((first, second) => first - second)

    const median = Math.round(durations[Math.floor(durations.length / 2)] * 10) / 10
    const worst = Math.round(durations[durations.length - 1] * 10) / 10

    expect(afterMount, 'one pass over the rows to read the keys').toBe(100000)
    expect(keyOf.mock.calls.length, brief({ afterMount, now: keyOf.mock.calls.length })).toBe(afterMount)
    expect(seen.renders - renders, brief({ renders: seen.renders - renders })).toBeLessThanOrEqual(60)
    expect(median, brief({ median, worst, durations: durations.length })).toBeLessThan(150)
    expect(worst, brief({ median, worst })).toBeLessThan(800)
    expect(dataRows().length).toBeLessThan(100)
    expect(blankPoints(rootBand())).toEqual([])

    unmount()
  })
})
