import { useCallback, useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Combobox } from '@components/common/Combobox/index.tsx'
import { Tooltip } from '@components/common/Tooltip/index.tsx'
import { Popover } from '@components/common/Popover/index.tsx'
import { Button } from '@components/common/Button/index.tsx'
import { Drawer } from '@components/common/Drawer/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { listboxOffset } from '@components/common/Combobox/defaultData.ts'
import { ptBR } from '@locales/ptBR.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { frames } from '../../../support/settle.ts'
import { part, parts } from '../../../support/hookProbes.ts'

import type { ComboboxOption } from '@components/common/Combobox/types.ts'
import type { PortalContainer } from '@utils/portalContainer.ts'
import type { DrawerSide } from '@components/common/Drawer/types.ts'
import type { ReactElement } from 'react'

type Way = 'function' | 'stable function' | 'element'

const fruits: ComboboxOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'wide', label: 'A label that is so long that it makes the list wider than the panel of the drawer that holds the field' }
]

const Panel = ({ way, side, children, far = false }: { way: Way; side: DrawerSide; children: (container: PortalContainer) => ReactElement; far?: boolean }) => {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  const stable = useCallback(() => bodyRef.current, [])
  const attach = useCallback((node: HTMLDivElement | null) => {
    bodyRef.current = node
    setHost(node)
  }, [])
  const container = way === 'element' ? host : way === 'stable function' ? stable : () => bodyRef.current

  return (
    <Drawer open onClose={() => undefined} title="Filters" side={side} size="sm">
      <div ref={attach} style={{ paddingBlock: 24, display: 'flex', flexDirection: 'column', alignItems: far ? (side === 'end' ? 'flex-start' : 'flex-end') : 'stretch' }}>
        {children(container)}
      </div>
    </Drawer>
  )
}

const field = () => document.querySelector<HTMLInputElement>('[data-slot="combobox-input"]') as HTMLInputElement

const listbox = () => document.body.querySelector<HTMLElement>('[data-slot="combobox-listbox"]') as HTMLElement

const body = () => part('drawer-body')

const errors: string[] = []

const record = (event: ErrorEvent) => errors.push(event.message)

beforeEach(() => {
  errors.length = 0
  window.addEventListener('error', record)
})

afterEach(() => {
  window.removeEventListener('error', record)
  expect(errors.filter((message) => message.includes('ResizeObserver'))).toEqual([])
})

const insideBody = (slot: string) => expect.poll(() => !!document.querySelector(`[data-slot="${slot}"]`)?.closest('[data-slot="drawer-body"]')).toBe(true)

const hits = (element: Element, x: number, y: number) => element.contains(document.elementFromPoint(x, y))

const centeredOn = (anchor: DOMRect, box: DOMRect) => {
  const room = document.documentElement.clientWidth
  const left = Math.min(Math.max(anchor.left + anchor.width / 2 - box.width / 2, 8), room - 8 - box.width)

  return Math.abs(box.left - left) <= 1
}

const wholeWideOption = () => {
  const anchor = part('combobox-control').getBoundingClientRect()
  const box = listbox().getBoundingClientRect()
  const panel = part('drawer-panel').getBoundingClientRect()
  const wide = parts('combobox-option').find((option) => option.textContent?.startsWith('A label')) as HTMLElement
  const wideBox = wide.getBoundingClientRect()

  expect(listbox().dataset.placement).toMatch(/^bottom/)
  expect(Math.abs(box.top - (anchor.bottom + listboxOffset))).toBeLessThanOrEqual(1)
  expect(box.width).toBeGreaterThan(panel.width)
  expect(hits(wide, wideBox.left + 4, wideBox.top + wideBox.height / 2)).toBe(true)
  expect(hits(wide, wideBox.right - 4, wideBox.top + wideBox.height / 2)).toBe(true)
}

describe.each<Way>(['function', 'stable function', 'element'])('overlays inside the body of a Drawer, with the container given as %s', (way) => {
  describe.each<DrawerSide>(['start', 'end'])('on the %s side', (side) => {
    it('puts the list of a Combobox under the field, open from the first render, and does not cut it at the edge of the panel', async () => {
      renderInBrowser(<Panel way={way} side={side}>{(container) => <Combobox label="Fruit" options={fruits} filter={false} open container={container} />}</Panel>)
      await insideBody('combobox-listbox')
      await expect.poll(() => listbox().dataset.placement ?? '').not.toBe('')
      await frames(3)

      wholeWideOption()
    })

    it('puts the list of a Combobox under the field when it opens by typing, and keeps a wide list whole beyond the panel', async () => {
      renderInBrowser(<Panel way={way} side={side}>{(container) => <Combobox label="Fruit" options={fruits} container={container} />}</Panel>)
      await expect.poll(() => parts('drawer-panel').length).toBe(1)
      await userEvent.click(field())
      await userEvent.keyboard('a')
      await insideBody('combobox-listbox')
      await expect.poll(() => listbox().dataset.placement ?? '').not.toBe('')
      await frames(3)

      wholeWideOption()
    })

    it('puts a Popover under its trigger and does not cut a content that is wider than the panel', async () => {
      renderInBrowser(
        <Panel way={way} side={side} far>
          {(container) => (
            <Popover open content={<p>Details of the order</p>} container={container} contentStyle={{ inlineSize: 480 }}>
              <Button>Details</Button>
            </Popover>
          )}
        </Panel>
      )
      await insideBody('popover-content')
      await expect.poll(() => part('popover-content').dataset.placement ?? '').not.toBe('')
      await frames(3)
      const anchor = part('popover-trigger').getBoundingClientRect()
      const content = part('popover-content')
      const box = content.getBoundingClientRect()
      const panel = part('drawer-panel').getBoundingClientRect()

      expect(Math.abs(box.top - (anchor.bottom + 8))).toBeLessThanOrEqual(1)
      expect(centeredOn(anchor, box)).toBe(true)
      expect(Math.round(box.width)).toBe(480)
      expect(box.width).toBeGreaterThan(panel.width)
      expect(hits(content, box.left + 4, box.top + 4)).toBe(true)
      expect(hits(content, box.right - 4, box.top + 4)).toBe(true)
    })

    it('puts a Tooltip above its trigger when it shows on hover', async () => {
      renderInBrowser(
        <Panel way={way} side={side} far>
          {(container) => (
            <Tooltip text="Copy the link to this filter so that you can send it to a colleague who works with you" container={container} openDelay={0}>
              <Button>Link</Button>
            </Tooltip>
          )}
        </Panel>
      )
      await userEvent.hover(page.getByRole('button', { name: 'Link' }))
      await insideBody('tooltip-bubble')
      await expect.poll(() => part('tooltip-bubble').dataset.placement ?? '').not.toBe('')
      await frames(3)
      const anchor = part('tooltip-trigger').getBoundingClientRect()
      const box = part('tooltip-bubble').getBoundingClientRect()

      expect(Math.abs(anchor.top - box.bottom - 8)).toBeLessThanOrEqual(1)
      expect(centeredOn(anchor, box)).toBe(true)
      expect(box.width).toBeGreaterThan(anchor.width * 3)
    })
  })
})

describe('the list of a Combobox inside the body of a Drawer in a right-to-left page', () => {
  it.each<DrawerSide>(['start', 'end'])('draws a wide list whole under the field on the %s side', async (side) => {
    renderInBrowser(
      <div dir="rtl">
        <UIProvider locale={{ ...ptBR, dir: 'rtl' }} motion={{ mode: 'never' }}>
          <Panel way="function" side={side}>
            {(container) => <Combobox label="Fruit" options={fruits} filter={false} open container={container} />}
          </Panel>
        </UIProvider>
      </div>
    )
    await insideBody('combobox-listbox')
    await expect.poll(() => listbox().dataset.placement ?? '').not.toBe('')
    await frames(3)

    wholeWideOption()
  })
})

describe('the list of a Combobox inside the body of a Drawer that scrolls', () => {
  it('follows the field when the body scrolls', async () => {
    renderInBrowser(
      <Panel way="function" side="end">
        {(container) => (
          <>
            <Combobox label="Fruit" options={fruits} filter={false} open container={container} />
            <div style={{ blockSize: 1600 }} />
          </>
        )}
      </Panel>
    )
    await insideBody('combobox-listbox')
    await expect.poll(() => listbox().dataset.placement ?? '').not.toBe('')
    await frames(3)
    const gap = listbox().getBoundingClientRect().top - part('combobox-control').getBoundingClientRect().bottom

    body().scrollTop = 20

    await expect.poll(() => Math.round(listbox().getBoundingClientRect().top - part('combobox-control').getBoundingClientRect().bottom)).toBe(Math.round(gap))
    wholeWideOption()
  })
})
