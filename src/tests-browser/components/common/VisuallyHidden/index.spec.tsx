import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { VisuallyHidden } from '@components/common/VisuallyHidden/index.tsx'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { capture } from '../../../support/pixels.ts'

import type { CSSProperties } from 'react'

const cell: CSSProperties = { background: 'rgb(255, 0, 0)', color: 'rgb(0, 0, 255)', padding: 24, border: '4px solid rgb(0, 128, 0)', fontSize: 32 }

const sheet = (
  <table style={{ borderCollapse: 'collapse' }}>
    <caption>Visits by month</caption>
    <thead>
      <tr>
        <th style={cell}>Month</th>
        <th style={cell}>Visits</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style={cell}>January</td>
        <td style={cell}>120</td>
      </tr>
      <tr>
        <td style={cell}>February</td>
        <td style={cell}>140</td>
      </tr>
      <tr>
        <td style={cell}>March</td>
        <td style={cell}>160</td>
      </tr>
    </tbody>
  </table>
)

const hidden = () => document.querySelector('[data-slot="visually-hidden"]') as HTMLElement

const isInk = ({ r, g, b }: { r: number; g: number; b: number }) => (r === 255 && g === 0 && b === 0) || (r === 0 && g === 0 && b === 255) || (r === 0 && g === 128 && b === 0)

const inkIn = async (width: number, height: number) => {
  const colorAt = await capture()
  let found = 0

  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (isInk(colorAt(x, y))) found++

  return found
}

const scrollSizes = (element: Element) => ({ width: element.scrollWidth, height: element.scrollHeight, client: [element.clientWidth, element.clientHeight] })

const pageScrollbars = () => [window.innerWidth - document.documentElement.clientWidth, window.innerHeight - document.documentElement.clientHeight]

describe('VisuallyHidden in a real browser', () => {
  it('shows the same table when nothing hides it, so the check for ink can fail', async () => {
    renderInBrowser(<div>{sheet}</div>)

    expect(await inkIn(640, 400)).toBeGreaterThan(1000)
  })

  describe.each([
    { tag: 'span', parent: 'a positioned parent', position: 'relative' },
    { tag: 'span', parent: 'a parent that is not positioned', position: 'static' },
    { tag: 'div', parent: 'a positioned parent', position: 'relative' },
    { tag: 'div', parent: 'a parent that is not positioned', position: 'static' }
  ] as const)('as a $tag inside $parent', ({ tag, position }) => {
    const render = (withContent: boolean) =>
      renderInBrowser(
        <div data-testid="parent" style={{ position, inlineSize: 240, blockSize: 120, overflow: 'auto', background: 'rgb(240, 240, 240)' }}>
          <p style={{ margin: 0 }}>Visible text</p>
          {withContent ? <VisuallyHidden as={tag}>{sheet}</VisuallyHidden> : null}
        </div>
      )

    it('takes one CSS pixel by one', () => {
      render(true)
      const box = hidden().getBoundingClientRect()

      expect(hidden().tagName.toLowerCase()).toBe(tag)
      expect(box.width).toBe(1)
      expect(box.height).toBe(1)
      expect(getComputedStyle(hidden()).position).toBe('absolute')
    })

    it('paints nothing of the content it holds', async () => {
      render(true)

      expect(await inkIn(640, 400)).toBe(0)
    })

    it('does not change the scroll size of its container or of the page, and creates no scrollbar', () => {
      const first = render(false)
      const parent = page.getByTestId('parent').element() as HTMLElement
      const before = { parent: scrollSizes(parent), page: scrollSizes(document.documentElement), scrollbars: pageScrollbars(), offset: [parent.offsetWidth, parent.offsetHeight] }

      first.unmount()
      render(true)
      const later = page.getByTestId('parent').element() as HTMLElement

      expect(scrollSizes(later)).toEqual(before.parent)
      expect(scrollSizes(document.documentElement)).toEqual(before.page)
      expect([later.offsetWidth, later.offsetHeight]).toEqual(before.offset)
      expect(later.offsetWidth).toBe(later.clientWidth)
      expect(later.offsetHeight).toBe(later.clientHeight)
      expect(pageScrollbars()).toEqual(before.scrollbars)
    })

    it('leaves the table in the accessibility tree with its cells', () => {
      render(true)
      const table = page.getByRole('table', { name: 'Visits by month' })

      expect(table.elements()).toHaveLength(1)
      expect(page.getByRole('row').elements()).toHaveLength(4)
      expect(page.getByRole('cell').elements().map((element) => element.textContent)).toEqual(['Month', 'Visits', 'January', '120', 'February', '140', 'March', '160'])
      expect(page.getByRole('cell', { name: 'February' }).elements()).toHaveLength(1)
    })

    it('has no axe violations', async () => {
      render(true)

      expect(await accessibilityViolations(document.body)).toEqual([])
    })
  })
})
