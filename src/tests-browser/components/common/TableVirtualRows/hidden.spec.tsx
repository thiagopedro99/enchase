import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { renderInBrowser } from '../../../support/harness.tsx'
import { part } from '../../../support/hookProbes.ts'
import { Demo } from './support.tsx'
import { blankPoints, brief, dataRows, pageBand, rect, rootBand, seen, waitFrames } from './probes.tsx'

const loopErrors: string[] = []

const listen = (event: ErrorEvent) => {
  if (event.message.includes('ResizeObserver loop')) loopErrors.push(event.message)
}

const box = () => document.getElementById('box') as HTMLElement

const show = async () => {
  box().style.display = 'block'
  await waitFrames(6)
}

const hide = async () => {
  box().style.display = 'none'
  await waitFrames(4)
}

beforeEach(async () => {
  loopErrors.length = 0
  window.addEventListener('error', listen)
  await page.viewport(1280, 1800)
})

afterEach(() => {
  window.removeEventListener('error', listen)
  seen.virtual = undefined
  seen.renders = 0
})

describe('useTableVirtualRows in a table that is hidden when it mounts or hides later', () => {
  it('draws the rows of a tall root that is shown after it mounted without layout', async () => {
    const warn = vi.spyOn(console, 'warn')
    const error = vi.spyOn(console, 'error')

    renderInBrowser(
      <div id="box" style={{ display: 'none' }}>
        <Demo height={1400} />
      </div>
    )
    await waitFrames(3)

    const before = dataRows().length

    await show()

    expect(blankPoints(rootBand()), brief({ before, after: dataRows().length })).toEqual([])
    expect(dataRows().length).toBeGreaterThan(before)
    expect(dataRows().length).toBeLessThan(100)
    expect([warn.mock.calls.length, error.mock.calls.length, loopErrors]).toEqual([0, 0, []])
  })

  it('draws the rows of a table in a page taller than its first 24 rows when it is shown', async () => {
    renderInBrowser(
      <div id="box" style={{ display: 'none' }}>
        <Demo height={null} />
      </div>
    )
    await waitFrames(3)
    await show()

    const band = pageBand()

    expect(band.bottom - band.top, 'the viewport is taller than the 24 rows').toBeGreaterThan(24 * dataRows()[0].getBoundingClientRect().height + 100)
    expect(blankPoints(band), brief({ rows: dataRows().length, inner: window.innerHeight })).toEqual([])
    expect(loopErrors).toEqual([])
  })

  it('wakes up again when it is hidden after it had layout and shown in another size', async () => {
    renderInBrowser(
      <div id="box" style={{ display: 'none' }}>
        <Demo height={1400} />
      </div>
    )
    await waitFrames(3)
    await show()

    const first = dataRows().length

    expect(first, 'the first show drew more than the first 24 rows').toBeGreaterThan(24)

    await hide()

    document.querySelector<HTMLElement>('[data-slot="table"]')?.style.setProperty('max-block-size', '300px')
    await show()

    expect(blankPoints(rootBand())).toEqual([])
    expect(dataRows().length, brief({ first, second: dataRows().length })).toBeLessThan(first)

    await hide()
    document.querySelector<HTMLElement>('[data-slot="table"]')?.style.setProperty('max-block-size', '1500px')
    await show()

    expect(blankPoints(rootBand())).toEqual([])
    expect(dataRows().length).toBeGreaterThan(first - 1)
    expect(loopErrors).toEqual([])
  })

  it('wakes up in a page table that had layout, was hidden and was shown again', async () => {
    renderInBrowser(
      <div id="box" style={{ display: 'none' }}>
        <Demo height={null} before={<div style={{ blockSize: 100 }} />} />
      </div>
    )
    await waitFrames(3)
    await show()
    await hide()
    await show()

    expect(dataRows().length).toBeGreaterThan(24)

    expect(blankPoints(pageBand())).toEqual([])
    expect(loopErrors).toEqual([])
  })

  it('draws more rows when a pane that scrolls the table grows without a resize of the window', async () => {
    renderInBrowser(
      <div id="box" style={{ blockSize: 300, overflowY: 'auto' }}>
        <Demo height={null} />
      </div>
    )
    await waitFrames(4)

    const first = dataRows().length

    box().style.blockSize = '1500px'
    await waitFrames(6)

    const paneTop = box().getBoundingClientRect()
    const bodyTop = rect(part('table-body')).top

    expect(dataRows().length, brief({ first })).toBeGreaterThan(first)
    expect(blankPoints({ top: Math.max(paneTop.top, bodyTop), bottom: paneTop.bottom })).toEqual([])
    expect(loopErrors).toEqual([])
  })
})
