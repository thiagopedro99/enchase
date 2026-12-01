import { afterEach, describe, expect, it } from 'vitest'

import { renderInBrowser } from '../../../support/harness.tsx'
import { Demo } from './support.tsx'
import { blankPoints, brief, dataRows, firstVisible, headerBottom, indexes, maxScroll, rect, root, rootBand, rowIndexOf, seen, variedItems, waitFrames } from './probes.tsx'

import type { ScrollAlign } from '@components/common/TableVirtualRows/types.ts'

afterEach(() => {
  seen.virtual = undefined
  seen.renders = 0
  document.body.removeAttribute('style')
})

const scrollTo = async (top: number) => {
  root().scrollTop = top
  await waitFrames(2)
}

describe('useTableVirtualRows with the root scrolling in a real browser', () => {
  it('draws a few of the 10,000 rows, and the root scrolls the height of all of them', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)

    const rowHeight = rect(dataRows()[0]).height
    const body = rect(document.querySelector('[data-slot="table-body"]') as Element).height

    expect(dataRows().length, brief({ rows: dataRows().length })).toBeLessThan(100)
    expect(dataRows().length).toBeGreaterThan(10)
    expect(Math.abs(body - 10000 * rowHeight), brief({ body, rowHeight })).toBeLessThanOrEqual(rowHeight)
    expect(root().scrollHeight).toBeGreaterThan(10000 * rowHeight)
    expect(root().getAttribute('aria-rowcount') ?? document.querySelector('table')?.getAttribute('aria-rowcount')).toBe('10001')
  })

  it('keeps the visible band covered while it scrolls down in steps and back, and ends at the first row against the header', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)

    const stops: { top: number; blank: number[]; drawn: number }[] = []

    for (let step = 0; step < 40; step += 1) {
      await scrollTo(root().scrollTop + 300)
      stops.push({ top: root().scrollTop, blank: blankPoints(rootBand()), drawn: dataRows().length })
    }

    for (let step = 0; step < 40; step += 1) {
      await scrollTo(root().scrollTop - 300)
      stops.push({ top: root().scrollTop, blank: blankPoints(rootBand()), drawn: dataRows().length })
    }

    expect(stops.filter((stop) => stop.blank.length > 0).map((stop) => ({ ...stop, blank: stop.blank.slice(0, 3) })).slice(0, 4), 'stops with a blank band').toEqual([])
    expect(Math.max(...stops.map((stop) => stop.drawn))).toBeLessThan(100)
    expect(root().scrollTop).toBe(0)
    expect(rowIndexOf(dataRows()[0])).toBe(0)
    expect(Math.abs(rect(dataRows()[0]).top - headerBottom()), brief({ row: rect(dataRows()[0]).top, header: headerBottom() })).toBeLessThanOrEqual(1)
  })

  it('ends at the last row, with its bottom against the end of the content', async () => {
    renderInBrowser(<Demo />)
    await waitFrames(3)
    await scrollTo(maxScroll(root()))
    await scrollTo(maxScroll(root()))

    const last = dataRows().at(-1) as HTMLElement
    const band = rootBand()

    expect(rowIndexOf(last)).toBe(9999)
    expect(Math.abs(rect(last).bottom - band.bottom), brief({ bottom: rect(last).bottom, band, scrollTop: root().scrollTop, max: maxScroll(root()) })).toBeLessThanOrEqual(1.5)
    expect(blankPoints(band)).toEqual([])
    expect(dataRows().length).toBeLessThan(100)
  })

  it('does not move the first visible row by more than a pixel when rows above it are measured, going down and up', async () => {
    renderInBrowser(<Demo rows={variedItems} />)
    await waitFrames(3)

    const drift: { step: number; error: number; index: number }[] = []

    const move = async (distance: number) => {
      const band = rootBand()
      const row = firstVisible(band.top)
      const top = rect(row).top
      const index = rowIndexOf(row)

      const target = Math.max(0, root().scrollTop + distance)
      const applied = target - root().scrollTop

      await scrollTo(target)

      const same = dataRows().find((candidate) => rowIndexOf(candidate) === index)

      if (same && Math.abs(rect(same).top - top + applied) > 1) drift.push({ step: -1, index, error: JSON.stringify((window as unknown as { __log: unknown[] }).__log) as unknown as number })
      ;(window as unknown as { __log: unknown[] }).__log = []
      if (same) drift.push({ step: distance, index, error: Math.round((rect(same).top - top + applied) * 100) / 100 })
    }

    for (let step = 0; step < 30; step += 1) await move(237)

    await scrollTo(150000)

    for (let step = 0; step < 30; step += 1) await move(-251)
    for (let step = 0; step < 30; step += 1) await move(237)

    await scrollTo(250000)

    for (let step = 0; step < 30; step += 1) await move(-251)

    expect(drift.length).toBeGreaterThan(100)
    expect(drift.filter((entry) => Math.abs(entry.error) > 1).slice(0, 5), 'steps where the row jumped').toEqual([])
    expect(blankPoints(rootBand())).toEqual([])
  })

  it.each(['start', 'center', 'end', 'nearest'] as ScrollAlign[])('puts row 7000 in view aligned to the %s, with estimated heights on the way', async (align) => {
    renderInBrowser(<Demo rows={variedItems} />)
    await waitFrames(3)
    seen.virtual?.scrollToIndex(7000, { align })

    const error = () => {
      const row = dataRows().find((candidate) => rowIndexOf(candidate) === 7000)

      if (!row) return 99999

      const band = rootBand()
      const box = rect(row)

      if (align === 'start') return box.top - band.top
      if (align === 'center') return box.top + box.height / 2 - (band.top + (band.bottom - band.top) / 2)

      return box.bottom - band.bottom
    }

    await expect.poll(() => Math.abs(error()), { timeout: 5000 }).toBeLessThanOrEqual(1.5)
    await waitFrames(4)

    expect(Math.abs(error()), brief({ align, error: error() })).toBeLessThanOrEqual(1.5)
    expect(blankPoints(rootBand())).toEqual([])
    expect(indexes().includes(7000)).toBe(true)
  })
})
