import { useCallback, useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import { Combobox } from '@components/common/Combobox/index.tsx'
import { Modal } from '@components/common/Modal/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { listboxOffset } from '@components/common/Combobox/defaultData.ts'
import { ptBR } from '@locales/ptBR.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { frames, waitForSettled } from '../../../support/settle.ts'
import { part, parts } from '../../../support/hookProbes.ts'

import type { ComboboxOption } from '@components/common/Combobox/types.ts'
import type { CSSProperties } from 'react'

const fruits: ComboboxOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'grape', label: 'Grape' },
  { value: 'kiwi', label: 'Kiwi' }
]

type Way = 'function' | 'stable function' | 'element'

type DialogProps = {
  way: Way
  opened?: boolean
  rtl?: boolean
  tall?: boolean
  style?: CSSProperties
}

const field = () => document.querySelector<HTMLInputElement>('[data-slot="combobox-input"]') as HTMLInputElement

const control = () => part('combobox-control')

const listbox = () => document.body.querySelector<HTMLElement>('[data-slot="combobox-listbox"]')

const body = () => part('modal-body')

const tolerance = 1

const inside = () => expect.poll(() => !!listbox()?.parentElement?.closest('[data-slot="modal-body"]')).toBe(true)

const ready = async () => {
  await inside()
  await expect.poll(() => listbox()?.dataset.placement ?? '', { timeout: 4000 }).not.toBe('')
}

const Dialog = ({ way, opened = true, rtl = false, tall = false, style }: DialogProps) => {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  const stable = useCallback(() => bodyRef.current, [])
  const attach = useCallback((node: HTMLDivElement | null) => {
    bodyRef.current = node
    setHost(node)
  }, [])
  const container = way === 'element' ? host : way === 'stable function' ? stable : () => bodyRef.current

  return (
    <Modal open onClose={() => undefined} title="Search" style={style}>
      <div ref={attach} dir={rtl ? 'rtl' : undefined}>
        <Combobox label="Fruit" options={fruits} filter={false} open={opened ? true : undefined} container={container} />
        {tall && <div style={{ blockSize: 1200 }} />}
      </div>
    </Modal>
  )
}

const expectBelow = () => {
  const anchor = control().getBoundingClientRect()
  const box = (listbox() as HTMLElement).getBoundingClientRect()

  expect(listbox()).toHaveAttribute('data-placement', 'bottom-start')
  expect(Math.abs(box.top - (anchor.bottom + listboxOffset))).toBeLessThanOrEqual(tolerance)
  expect(Math.abs(box.left - anchor.left)).toBeLessThanOrEqual(tolerance)
  expect(Math.abs(box.width - anchor.width)).toBeLessThanOrEqual(tolerance)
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

describe.each<Way>(['function', 'stable function', 'element'])('the list of a Combobox in a Modal, with the container given as %s', (way) => {
  it('sits under the field with its width when it is open from the first render', async () => {
    renderInBrowser(<Dialog way={way} />)
    await ready()
    await frames(3)

    expectBelow()
  })

  it('sits under the field with its width when it opens later by typing', async () => {
    renderInBrowser(<Dialog way={way} opened={false} />)
    await expect.poll(() => parts('modal-panel').length).toBe(1)
    await userEvent.click(field())
    await userEvent.keyboard('a')
    await ready()
    await frames(3)

    expectBelow()
  })

  it('follows the field when the body of the modal scrolls', async () => {
    renderInBrowser(<Dialog way={way} tall />)
    await ready()
    await frames(3)
    const gap = (listbox() as HTMLElement).getBoundingClientRect().top - control().getBoundingClientRect().bottom

    body().scrollTop = 24

    await expect.poll(() => Math.round(control().getBoundingClientRect().top)).toBeLessThan(Math.round(body().getBoundingClientRect().top + 60))
    await expect.poll(() => Math.round((listbox() as HTMLElement).getBoundingClientRect().top - control().getBoundingClientRect().bottom)).toBe(Math.round(gap))
    expectBelow()
  })

  it('opens above the field when the dialog sits near the bottom of the window', async () => {
    renderInBrowser(<Dialog way={way} style={{ top: 'auto', bottom: 8 }} />)
    await ready()
    await frames(3)
    const anchor = control().getBoundingClientRect()
    const box = (listbox() as HTMLElement).getBoundingClientRect()

    expect(listbox()?.dataset.placement).toBe('top-start')
    expect(Math.abs(box.bottom - (anchor.top - listboxOffset))).toBeLessThanOrEqual(tolerance)
    expect(Math.abs(box.left - anchor.left)).toBeLessThanOrEqual(tolerance)
    expect(Math.abs(box.width - anchor.width)).toBeLessThanOrEqual(tolerance)
  })

  it('aligns to the right edge of the field in a right-to-left page', async () => {
    renderInBrowser(
      <div dir="rtl">
        <UIProvider locale={{ ...ptBR, dir: 'rtl' }} motion={{ mode: 'never' }}>
          <Dialog way={way} rtl />
        </UIProvider>
      </div>
    )
    await ready()
    await frames(3)
    const anchor = control().getBoundingClientRect()
    const box = (listbox() as HTMLElement).getBoundingClientRect()

    expect(listbox()?.dataset.placement).toBe('bottom-start')
    expect(Math.abs(box.top - (anchor.bottom + listboxOffset))).toBeLessThanOrEqual(tolerance)
    expect(Math.abs(box.right - anchor.right)).toBeLessThanOrEqual(tolerance)
    expect(Math.abs(box.width - anchor.width)).toBeLessThanOrEqual(tolerance)
  })
})

describe('the list of a Combobox in a Modal that is still animating in', () => {
  it('ends under the field with its width once the panel has settled', async () => {
    renderInBrowser(<Dialog way="function" />, 'auto')
    await ready()
    await waitForSettled(() => part('modal-panel'))
    await frames(3)

    expectBelow()
  })
})
