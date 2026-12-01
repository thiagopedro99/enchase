import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { renderInBrowser } from '../../../support/harness.tsx'
import { part } from '../../../support/hookProbes.ts'
import { Demo } from './support.tsx'
import { blankPoints, brief, dataRows, firstVisible, indexes, pageBand, rect, root, rowIndexOf, seen, variedItems, waitFrames } from './probes.tsx'

import type { ScrollAlign } from '@components/common/TableVirtualRows/types.ts'

const before = <div data-testid="before" style={{ blockSize: 300 }} />

const after = <div data-testid="after" style={{ blockSize: 500 }} />

const scrollRoot = () => document.scrollingElement as HTMLElement

const scrollTo = async (top: number) => {
  scrollRoot().scrollTop = top
  await waitFrames(2)
}

const maxScroll = () => scrollRoot().scrollHeight - scrollRoot().clientHeight

beforeEach(async () => {
  await page.viewport(1280, 800)
})

afterEach(() => {
  seen.virtual = undefined
  seen.renders = 0
  scrollRoot().scrollTop = 0
})

const tableBody = () => part('table-body')

describe('useTableVirtualRows with the page scrolling in a real browser', () => {
  it('draws a few of the 10,000 rows in a table that has no height limit, and the page scrolls the height of all of them', async () => {
    renderInBrowser(<Demo height={null} before={before} after={after} />)
    await waitFrames(3)

    const rowHeight = rect(dataRows()[0]).height

    expect(dataRows().length, brief({ rows: dataRows().length })).toBeLessThan(100)
    expect(root().scrollHeight, 'the root does not scroll by itself').toBeLessThanOrEqual(root().clientHeight + 1)
    expect(scrollRoot().scrollHeight).toBeGreaterThan(10000 * rowHeight)
    expect(rect(tableBody()).height).toBeGreaterThan(9990 * rowHeight)
  })

  it('keeps the visible band covered while the page scrolls down in steps and back, and ends at the first row against the header', async () => {
    renderInBrowser(<Demo height={null} before={before} after={after} />)
    await waitFrames(3)

    const stops: { top: number; blank: number[]; drawn: number }[] = []

    for (let step = 0; step < 40; step += 1) {
      await scrollTo(scrollRoot().scrollTop + 300)
      stops.push({ top: scrollRoot().scrollTop, blank: blankPoints(pageBand()), drawn: dataRows().length })
    }

    for (let step = 0; step < 40; step += 1) {
      await scrollTo(scrollRoot().scrollTop - 300)
      stops.push({ top: scrollRoot().scrollTop, blank: blankPoints(pageBand()), drawn: dataRows().length })
    }

    expect(stops.filter((stop) => stop.blank.length > 0).map((stop) => ({ ...stop, blank: stop.blank.slice(0, 3) })).slice(0, 4), 'stops with a blank band').toEqual([])
    expect(Math.max(...stops.map((stop) => stop.drawn))).toBeLessThan(100)
    expect(scrollRoot().scrollTop).toBe(0)
    expect(rowIndexOf(dataRows()[0])).toBe(0)
    expect(Math.abs(rect(dataRows()[0]).top - rect(part('table-header')).bottom), brief({ row: rect(dataRows()[0]).top, header: rect(part('table-header')).bottom })).toBeLessThanOrEqual(1)
  })

  it('ends at the last row, with its bottom against the end of the table', async () => {
    renderInBrowser(<Demo height={null} before={before} after={after} />)
    await waitFrames(3)
    await scrollTo(maxScroll())
    await scrollTo(maxScroll())

    const last = dataRows().at(-1) as HTMLElement
    const end = rect(tableBody()).bottom

    expect(rowIndexOf(last)).toBe(9999)
    expect(Math.abs(rect(last).bottom - end), brief({ bottom: rect(last).bottom, end })).toBeLessThanOrEqual(1.5)
    expect(rect(document.querySelector('[data-testid="after"]') as Element).bottom).toBeLessThanOrEqual(window.innerHeight + 1)
    expect(blankPoints(pageBand())).toEqual([])
  })

  it('does not move the first visible row by more than a pixel when rows above it are measured, in rows of different heights', async () => {
    renderInBrowser(<Demo rows={variedItems} height={null} before={before} after={after} />)
    await waitFrames(3)

    const drift: { step: number; error: number; index: number }[] = []

    const move = async (distance: number) => {
      const top = Math.max(0, rect(part('table-body')).top)
      const row = firstVisible(top)
      const start = rect(row).top
      const index = rowIndexOf(row)
      const target = Math.max(0, scrollRoot().scrollTop + distance)
      const applied = target - scrollRoot().scrollTop

      await scrollTo(target)

      const same = dataRows().find((candidate) => rowIndexOf(candidate) === index)

      if (same) drift.push({ step: distance, index, error: Math.round((rect(same).top - start + applied) * 100) / 100 })
    }

    await scrollTo(150000)

    for (let step = 0; step < 30; step += 1) await move(-251)
    for (let step = 0; step < 30; step += 1) await move(237)

    expect(drift.length).toBeGreaterThan(40)
    expect(drift.filter((entry) => Math.abs(entry.error) > 1).slice(0, 5), 'steps where the row jumped').toEqual([])
  })

  it.each(['start', 'center', 'end'] as ScrollAlign[])('puts row 7000 in view aligned to the %s in the page', async (align) => {
    renderInBrowser(<Demo rows={variedItems} height={null} before={before} after={after} />)
    await waitFrames(3)
    seen.virtual?.scrollToIndex(7000, { align })

    const error = () => {
      const row = dataRows().find((candidate) => rowIndexOf(candidate) === 7000)

      if (!row) return 99999

      const box = rect(row)

      if (align === 'start') return box.top
      if (align === 'center') return box.top + box.height / 2 - window.innerHeight / 2

      return box.bottom - window.innerHeight
    }

    await expect.poll(() => Math.abs(error()), { timeout: 5000 }).toBeLessThanOrEqual(1.5)
    await waitFrames(4)

    expect(Math.abs(error()), brief({ align, error: error() })).toBeLessThanOrEqual(1.5)
    expect(indexes().includes(7000)).toBe(true)
  })

  it('also works when an ancestor with a height limit scrolls, and the table has none', async () => {
    renderInBrowser(
      <div data-testid="pane" style={{ blockSize: 400, overflowY: 'auto' }}>
        <Demo height={null} before={before} after={after} />
      </div>
    )
    await waitFrames(3)

    const pane = document.querySelector('[data-testid="pane"]') as HTMLElement

    for (let step = 0; step < 20; step += 1) {
      pane.scrollTop += 300
      await waitFrames(2)
    }

    const box = rect(pane)
    const covered = blankPoints({ top: Math.max(box.top, rect(part('table-header')).bottom), bottom: box.bottom })

    expect(pane.scrollTop).toBeGreaterThan(5000)
    expect(covered).toEqual([])
    expect(dataRows().length).toBeLessThan(100)
    expect(Math.min(...indexes())).toBeGreaterThan(100)
  })

  it('keeps the window of the first rows when the table starts below the fold and has not been reached', async () => {
    renderInBrowser(<Demo height={null} before={<div style={{ blockSize: 3000 }} />} after={after} />)
    await waitFrames(3)

    expect(dataRows().length).toBeLessThan(100)
    expect(indexes()[0]).toBe(0)

    await scrollTo(3000 - 100)

    expect(blankPoints(pageBand())).toEqual([])
  })
})
