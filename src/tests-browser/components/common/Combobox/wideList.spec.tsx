import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import { Combobox } from '@components/common/Combobox/index.tsx'
import { renderInBrowser } from '../../../support/harness.tsx'
import { frames } from '../../../support/settle.ts'
import { part } from '../../../support/hookProbes.ts'

import type { ComboboxOption } from '@components/common/Combobox/types.ts'

const fruits: ComboboxOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'wide', label: 'A label that is so long that it makes the list much wider than the field and than the room on the right of it' }
]

const Beside = ({ inside }: { inside: boolean }) => {
  const [host, setHost] = useState<HTMLDivElement | null>(null)

  return (
    <div ref={setHost} style={{ position: 'absolute', top: 40, left: 960, width: 280 }}>
      <Combobox label="Fruit" options={fruits} container={inside ? host : undefined} />
    </div>
  )
}

const listbox = () => document.body.querySelector<HTMLElement>('[data-slot="combobox-listbox"]') as HTMLElement

const errors: string[] = []

const record = (event: ErrorEvent) => errors.push(event.message)

beforeEach(() => {
  errors.length = 0
  window.addEventListener('error', record)
})

afterEach(() => {
  window.removeEventListener('error', record)
})

const widthOpened = async (inside: boolean) => {
  const view = renderInBrowser(<Beside inside={inside} />)

  await userEvent.click(part('combobox-input'))
  await userEvent.keyboard('a')
  await expect.poll(() => listbox()?.dataset.placement ?? '').not.toBe('')
  await frames(8)
  const box = listbox().getBoundingClientRect()

  view.unmount()

  return { width: box.width, right: box.right }
}

describe('a Combobox whose list is wider than the room that is left to the right of the field', () => {
  it('gives the list the width it has on the body when the container sits near the right edge, without looping the observers', async () => {
    const onBody = await widthOpened(false)
    const inside = await widthOpened(true)

    expect(Math.abs(inside.width - onBody.width)).toBeLessThanOrEqual(1)
    expect(inside.right).toBeLessThanOrEqual(window.innerWidth)
    expect(errors.filter((message) => message.includes('ResizeObserver'))).toEqual([])
  })
})
