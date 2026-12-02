import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { Combobox } from '@components/common/Combobox/index.tsx'
import { Button } from '@components/common/Button/index.tsx'
import { listboxOffset } from '@components/common/Combobox/defaultData.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { frames } from '../../../support/settle.ts'
import { part } from '../../../support/hookProbes.ts'

import type { ComboboxOption } from '@components/common/Combobox/types.ts'
import type { CSSProperties } from 'react'

const fruits: ComboboxOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'grape', label: 'Grape' },
  { value: 'kiwi', label: 'Kiwi' }
]

const makers: Record<string, CSSProperties> = {
  transform: { transform: 'translate(23px, 17px)' },
  filter: { filter: 'blur(0px)' },
  contain: { contain: 'paint' },
  'will-change': { willChange: 'transform' },
  perspective: { perspective: 900 }
}

const field = () => document.querySelector<HTMLInputElement>('[data-slot="combobox-input"]') as HTMLInputElement

const control = () => part('combobox-control')

const listbox = () => document.body.querySelector<HTMLElement>('[data-slot="combobox-listbox"]')

const placed = () => expect.poll(() => listbox()?.dataset.placement ?? '', { timeout: 4000 }).not.toBe('')

const tolerance = 1

const frameStyle: CSSProperties = { position: 'absolute', top: 100, left: 200, width: 360, minHeight: 120, padding: 16, boxSizing: 'border-box' }

type StageProps = {
  style?: CSSProperties
  tall?: number
  opened?: boolean
}

const Stage = ({ style, tall, opened = true }: StageProps) => {
  const [host, setHost] = useState<HTMLDivElement | null>(null)

  return (
    <div ref={setHost} style={{ ...frameStyle, ...style }} tabIndex={-1}>
      <Combobox label="Fruit" options={fruits} filter={false} open={opened ? true : undefined} container={host} />
      {tall && <div style={{ blockSize: tall }} />}
    </div>
  )
}

const expectUnder = () => {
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

describe('the list of a Combobox inside a container that is the containing block of fixed boxes', () => {
  it.each(Object.entries(makers))('sits under the field with its width when the container has %s', async (_name, maker) => {
    renderInBrowser(<Stage style={maker} />)
    await placed()
    await frames(3)

    expectUnder()
  })

  it('sits under the field when it opens later, in a container that also clips', async () => {
    renderInBrowser(<Stage style={{ ...makers.transform, overflow: 'hidden', minHeight: 360, border: '3px solid black' }} opened={false} />)
    await userEvent.click(field())
    await userEvent.keyboard('a')
    await placed()
    await frames(3)

    expectUnder()
  })

  it('follows the field when the container scrolls', async () => {
    renderInBrowser(<Stage style={{ ...makers.transform, overflow: 'auto', height: 360 }} tall={1200} />)
    await placed()
    await frames(3)
    const scroller = field().closest<HTMLElement>('[tabindex="-1"]') as HTMLElement
    const gap = (listbox() as HTMLElement).getBoundingClientRect().top - control().getBoundingClientRect().bottom

    scroller.scrollTop = 20

    await expect.poll(() => Math.round((listbox() as HTMLElement).getBoundingClientRect().top - control().getBoundingClientRect().bottom)).toBe(Math.round(gap))
    expect(scroller.scrollTop).toBe(20)
    expectUnder()
  })

  it('opens above the field, inside the clip of the container, when there is no room below it', async () => {
    renderInBrowser(<Stage style={{ ...makers.transform, top: 300, height: 260, overflow: 'hidden', display: 'flex', alignItems: 'flex-end' }} />)
    await placed()
    await frames(3)
    const anchor = control().getBoundingClientRect()
    const box = (listbox() as HTMLElement).getBoundingClientRect()
    const clip = (field().closest('[tabindex="-1"]') as HTMLElement).getBoundingClientRect()

    expect(listbox()?.dataset.placement).toBe('top-start')
    expect(Math.abs(box.bottom - (anchor.top - listboxOffset))).toBeLessThanOrEqual(tolerance)
    expect(box.top).toBeGreaterThanOrEqual(clip.top - tolerance)
  })

  it('moves with the container when the container prop changes while the list is open', async () => {
    const Switch = () => {
      const [first, setFirst] = useState<HTMLDivElement | null>(null)
      const [second, setSecond] = useState<HTMLDivElement | null>(null)
      const [useSecond, setUseSecond] = useState(false)

      return (
        <>
          <div ref={setFirst} style={{ ...frameStyle, ...makers.transform }}>
            <Combobox label="Fruit" options={fruits} filter={false} open container={useSecond ? second : first} />
          </div>
          <div ref={setSecond} style={{ position: 'absolute', top: 500, left: 700, width: 300, height: 100, transform: 'translate(40px, 10px)' }} />
          <Button style={{ position: 'absolute', top: 20, left: 20 }} onClick={() => setUseSecond(true)}>
            Move
          </Button>
        </>
      )
    }

    renderInBrowser(<Switch />)
    await placed()
    await userEvent.click(page.getByRole('button', { name: 'Move' }))
    await expect.poll(() => listbox()?.parentElement?.style.top).toBe('500px')
    await frames(3)

    expectUnder()
  })
})
