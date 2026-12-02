import { useCallback, useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { DateRangePicker } from '@components/common/DateRangePicker/index.tsx'
import { DatePicker } from '@components/common/DatePicker/index.tsx'
import { Tooltip } from '@components/common/Tooltip/index.tsx'
import { Popover } from '@components/common/Popover/index.tsx'
import { Button } from '@components/common/Button/index.tsx'
import { Modal } from '@components/common/Modal/index.tsx'
import { Menu } from '@components/common/Menu/index.tsx'
import { renderInBrowser } from '../../../support/harness.tsx'
import { frames } from '../../../support/settle.ts'
import { part } from '../../../support/hookProbes.ts'

import type { PortalContainer } from '@utils/portalContainer.ts'
import type { ReactElement } from 'react'

type Way = 'function' | 'stable function' | 'element'

type Overlay = {
  name: string
  trigger: string
  content: string
  side: 'top' | 'bottom'
  align: 'center' | 'start'
  offset: number
  settleMs?: number
  render: (container: PortalContainer, shown: boolean | undefined) => ReactElement
}

const items = [
  { id: 'edit', label: 'Edit', onSelect: () => undefined },
  { id: 'delete', label: 'Delete', onSelect: () => undefined }
]

const overlays: Overlay[] = [
  {
    name: 'Popover',
    trigger: 'popover-trigger',
    content: 'popover-content',
    side: 'bottom',
    align: 'center',
    offset: 8,
    render: (container, shown) => (
      <Popover open={shown} content={<p>Details of the order</p>} container={container}>
        <Button>Details</Button>
      </Popover>
    )
  },
  {
    name: 'Menu',
    trigger: 'popover-trigger',
    content: 'popover-content',
    side: 'bottom',
    align: 'start',
    offset: 4,
    render: (container, shown) => (
      <Menu open={shown} ariaLabel="Actions" items={items} container={container}>
        <Button>Actions</Button>
      </Menu>
    )
  },
  {
    name: 'DatePicker',
    trigger: 'popover-trigger',
    content: 'popover-content',
    side: 'bottom',
    align: 'start',
    offset: 4,
    render: (container, shown) => <DatePicker label="Day" open={shown} container={container} />
  },
  {
    name: 'DateRangePicker',
    trigger: 'popover-trigger',
    content: 'popover-content',
    side: 'bottom',
    align: 'start',
    offset: 4,
    render: (container, shown) => <DateRangePicker label="Stay" open={shown} container={container} />
  }
]

const Dialog = ({ way, children }: { way: Way; children: (container: PortalContainer) => ReactElement }) => {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  const stable = useCallback(() => bodyRef.current, [])
  const attach = useCallback((node: HTMLDivElement | null) => {
    bodyRef.current = node
    setHost(node)
  }, [])
  const container = way === 'element' ? host : way === 'stable function' ? stable : () => bodyRef.current

  return (
    <Modal open onClose={() => undefined} title="Order">
      <div ref={attach} style={{ paddingBlock: 24 }}>
        {children(container)}
      </div>
    </Modal>
  )
}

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

const expectNextTo = (overlay: Pick<Overlay, 'trigger' | 'content' | 'side' | 'align' | 'offset'>) => {
  const anchor = part(overlay.trigger).getBoundingClientRect()
  const box = part(overlay.content).getBoundingClientRect()

  expect(part(overlay.content).closest('[data-slot="modal-body"]')).not.toBeNull()
  expect(Math.abs((overlay.side === 'bottom' ? box.top - anchor.bottom : anchor.top - box.bottom) - overlay.offset)).toBeLessThanOrEqual(1)
  expect(Math.abs(overlay.align === 'center' ? box.left + box.width / 2 - (anchor.left + anchor.width / 2) : box.left - anchor.left)).toBeLessThanOrEqual(1)
}

describe.each<Way>(['function', 'stable function', 'element'])('overlays rendered inside a Modal, with the container given as %s', (way) => {
  describe.each(overlays)('$name', (overlay) => {
    it('sits next to its trigger when it is open from the first render', async () => {
      renderInBrowser(<Dialog way={way}>{(container) => overlay.render(container, true)}</Dialog>)
      await expect.poll(() => part(overlay.content)?.dataset.placement ?? '', { timeout: 4000 }).not.toBe('')
      await frames(3)

      expectNextTo(overlay)
    })
  })

  it('Popover sits next to its trigger when it opens later with a click', async () => {
    renderInBrowser(<Dialog way={way}>{(container) => overlays[0].render(container, undefined)}</Dialog>)
    await userEvent.click(page.getByRole('button', { name: 'Details' }))
    await expect.poll(() => part('popover-content')?.dataset.placement ?? '', { timeout: 4000 }).not.toBe('')
    await frames(3)

    expectNextTo(overlays[0])
  })

  it('Tooltip sits above its trigger when it shows on hover', async () => {
    renderInBrowser(
      <Dialog way={way}>
        {(container) => (
          <Tooltip text="Copy the link" container={container} openDelay={0}>
            <Button>Link</Button>
          </Tooltip>
        )}
      </Dialog>
    )
    await userEvent.hover(page.getByRole('button', { name: 'Link' }))
    await expect.poll(() => part('tooltip-bubble')?.dataset.placement ?? '', { timeout: 4000 }).not.toBe('')
    await frames(3)

    expectNextTo({ trigger: 'tooltip-trigger', content: 'tooltip-bubble', side: 'top', align: 'center', offset: 8 })
  })
})
