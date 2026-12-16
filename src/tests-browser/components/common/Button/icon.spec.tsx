import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import { Button } from '@components/common/Button/index.tsx'
import { ButtonLink } from '@components/common/ButtonLink/index.tsx'
import { PlusIcon } from '@components/common/Icon/icons/PlusIcon.tsx'
import { renderInBrowser } from '../../../support/harness.tsx'

import type { ReactElement } from 'react'

const textBox = (element: Element) => {
  const text = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE) as Text
  const range = document.createRange()

  range.selectNodeContents(text)

  return range.getBoundingClientRect()
}

const measure = (element: HTMLElement) => ({ icon: element.querySelector('svg')!.getBoundingClientRect(), text: textBox(element) })

const cases: Array<[string, (children: ReactElement) => ReactElement, string]> = [
  ['Button', (children) => <Button>{children}</Button>, 'button'],
  ['ButtonLink', (children) => <ButtonLink href="/docs">{children}</ButtonLink>, 'link']
]

describe.each(cases)('an icon next to the text of the %s in a real browser', (_name, make, role) => {
  const find = () => page.getByRole(role as 'button').element() as HTMLElement

  it('spaces an icon placed before the text by the gap of the button, on the start side in LTR', () => {
    renderInBrowser(
      make(
        <>
          <PlusIcon size={18} />
          Add item
        </>
      )
    )
    const { icon, text } = measure(find())

    expect(getComputedStyle(find()).columnGap).toBe('8px')
    expect(text.left - icon.right).toBeCloseTo(8, 1)
  })

  it('spaces an icon placed after the text by the same gap, on the end side in LTR', () => {
    renderInBrowser(
      make(
        <>
          Add item
          <PlusIcon size={18} />
        </>
      )
    )
    const { icon, text } = measure(find())

    expect(icon.left - text.right).toBeCloseTo(8, 1)
  })

  it('puts an icon placed before the text on the right in RTL, with the same gap', () => {
    renderInBrowser(
      <div dir="rtl">
        {make(
          <>
            <PlusIcon size={18} />
            Add item
          </>
        )}
      </div>
    )
    const { icon, text } = measure(find())

    expect(icon.left).toBeGreaterThan(text.right)
    expect(icon.left - text.right).toBeCloseTo(8, 1)
  })

  it('puts an icon placed after the text on the left in RTL, with the same gap', () => {
    renderInBrowser(
      <div dir="rtl">
        {make(
          <>
            Add item
            <PlusIcon size={18} />
          </>
        )}
      </div>
    )
    const { icon, text } = measure(find())

    expect(icon.right).toBeLessThan(text.left)
    expect(text.left - icon.right).toBeCloseTo(8, 1)
  })
})
