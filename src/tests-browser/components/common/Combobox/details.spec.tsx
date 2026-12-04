import { afterEach, describe, expect, it } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'

import { Combobox } from '@components/common/Combobox/index.tsx'
import { enchase } from '@styles/presets/enchase.ts'
import { material2 } from '@styles/presets/material2.ts'
import { material3 } from '@styles/presets/material3.ts'
import { shadcn } from '@styles/presets/shadcn.ts'
import { workbench } from '@styles/presets/workbench.ts'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { parseComputedColor } from '../../../support/color.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { onRoot, part, parts, style } from '../../../support/hookProbes.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { chromiumOnly } from '../../../support/browserSkips.ts'
import { frames, waitForSettled } from '../../../support/settle.ts'

import type { ComboboxOption } from '@components/common/Combobox/types.ts'
import type { ReactElement } from 'react'

const plans: ComboboxOption[] = [
  { value: 'free', label: 'Free', description: 'For trying it out' },
  { value: 'pro', label: 'Pro', description: 'For small teams that want shared workspaces, role based access, a longer history of changes and an invoice at the end of each month' },
  { value: 'team', label: 'Team', description: 'Averyveryveryverylongwordwithoutanyspacethatcannotbebrokenbythebrowseratwordboundaries', disabled: true },
  { value: 'plain', label: 'Plain' }
]

const regions: ComboboxOption[] = [
  { value: 'any', label: 'Anywhere' },
  ...['Brazil', 'Portugal', 'Japan', 'Kenya', 'Norway'].flatMap((country) => ['One', 'Two', 'Three', 'Four'].map((name) => ({ value: `${country}-${name}`, label: `${country} ${name}`, group: country })))
]

const field = () => document.querySelector<HTMLInputElement>('[data-slot="combobox-input"]') as HTMLInputElement

const listbox = () => document.body.querySelector<HTMLElement>('[data-slot="combobox-listbox"]') as HTMLElement

const options = () => parts('combobox-option')

const opened = () => expect.poll(() => document.body.querySelector('[data-slot="combobox-listbox"]')?.getAttribute('data-state')).toBe('open')

const stage = (ui: ReactElement, width = 320, top = 40) => <div style={{ position: 'absolute', top, left: 300, width }}>{ui}</div>

const inside = (item: Element, container: Element) => {
  const box = item.getBoundingClientRect()
  const area = container.getBoundingClientRect()

  return box.top >= area.top - 1 && box.bottom <= area.bottom + 1
}

const descriptionOf = (option: Element) => option.querySelector('[data-slot="combobox-option-description"]') as HTMLElement

const labelOf = (option: Element) => descriptionOf(option).previousElementSibling as HTMLElement

afterEach(() => {
  document.documentElement.removeAttribute('style')
  document.documentElement.removeAttribute('data-density')
})

describe('Combobox option descriptions in a real browser', () => {
  it('draws the description under the label, smaller than it and in the secondary text color, without making the option overflow', async () => {
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultOpen />, 360))
    await opened()
    const [free] = options()
    const label = labelOf(free).getBoundingClientRect()
    const description = descriptionOf(free).getBoundingClientRect()

    expect(description.top).toBeGreaterThanOrEqual(label.bottom - 1)
    expect(Math.abs(description.left - label.left)).toBeLessThanOrEqual(1)
    expect(parseFloat(getComputedStyle(descriptionOf(free)).fontSize)).toBeLessThan(parseFloat(getComputedStyle(labelOf(free)).fontSize))

    for (const option of options()) expect(option.scrollWidth).toBeLessThanOrEqual(option.clientWidth + 1)

    expect(listbox().scrollWidth).toBeLessThanOrEqual(listbox().clientWidth + 1)
  })

  it('wraps a long description inside the option and breaks a word that does not fit', async () => {
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultOpen listboxStyle={{ inlineSize: 260 }} />, 260))
    await opened()
    const [free, pro, team] = options()
    const line = parseFloat(getComputedStyle(descriptionOf(free)).lineHeight)

    expect(descriptionOf(pro).getBoundingClientRect().height).toBeGreaterThan(line * 2)
    expect(descriptionOf(team).getBoundingClientRect().height).toBeGreaterThan(line)

    for (const option of options()) {
      expect(descriptionOf(option)?.getBoundingClientRect().right ?? 0).toBeLessThanOrEqual(option.getBoundingClientRect().right + 1)
      expect(option.scrollWidth).toBeLessThanOrEqual(option.clientWidth + 1)
    }

    expect(listbox().scrollWidth).toBeLessThanOrEqual(listbox().clientWidth + 1)
  })

  it('keeps the check on the same line as the label and the text beside it, with a chosen option that has a description', async () => {
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultValue="pro" defaultOpen />, 360))
    await opened()
    const pro = options()[1]
    const check = pro.querySelector('svg') as SVGElement
    const text = labelOf(pro).parentElement as HTMLElement

    expect(check.getBoundingClientRect().left).toBeGreaterThanOrEqual(text.getBoundingClientRect().right - 1)
    expect(pro.scrollWidth).toBeLessThanOrEqual(pro.clientWidth + 1)
  })

  const axOptions = async () => {
    const client = cdp()

    await client.send('Accessibility.enable')

    const { frameTree } = (await client.send('Page.getFrameTree')) as { frameTree: { frame: { id: string }; childFrames?: unknown[] } }
    const ids: string[] = []
    const walk = (node: { frame: { id: string }; childFrames?: unknown[] }) => {
      ids.push(node.frame.id)
      ;(node.childFrames ?? []).forEach((child) => walk(child as typeof node))
    }

    walk(frameTree)

    const found: { name?: string; description?: string }[] = []

    for (const frameId of ids) {
      const { nodes } = (await client.send('Accessibility.getFullAXTree', { frameId })) as { nodes: { role?: { value: string }; name?: { value: string }; description?: { value: string } }[] }

      for (const node of nodes) if (node.role?.value === 'option') found.push({ name: node.name?.value, description: node.description?.value })
    }

    return found
  }

  chromiumOnly('accessibilityTree')('names each option by its label and then its description, as two words, and gives it no description of its own', async () => {
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultOpen />, 360))
    await opened()

    expect(await axOptions()).toEqual([
      { name: 'Free For trying it out', description: undefined },
      { name: `Pro ${plans[1]?.description}`, description: undefined },
      { name: `Team ${plans[2]?.description}`, description: undefined },
      { name: 'Plain', description: undefined }
    ])
  })

  it('finds an option by its label and its description with the role query of the browser', async () => {
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultOpen />, 360))
    await opened()

    await expect.element(page.getByRole('option', { name: 'Free For trying it out', exact: true })).toBeVisible()
    await expect.element(page.getByRole('option', { name: 'Plain', exact: true })).toBeVisible()
  })

  it('has no accessibility violations with descriptions, open, with one option chosen', async () => {
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultOpen defaultValue="pro" />, 360))
    await opened()
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })

  it('leaves the option without a description a plain row with the label alone', async () => {
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultOpen />))
    await opened()
    const plain = options()[3]

    expect(plain.children).toHaveLength(1)
    expect(plain.children[0].tagName).toBe('SPAN')
    expect(descriptionOf(plain)).toBeNull()
  })

  it('does not bold the description of the chosen option and dims it with a disabled option', async () => {
    onRoot({ '--enchase-combobox-option-font-weight-selected': '700' })
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultValue="free" defaultOpen />, 360))
    await opened()
    const [free, , team] = options()

    expect(getComputedStyle(free).fontWeight).toBe('700')
    expect(getComputedStyle(descriptionOf(free)).fontWeight).toBe('400')
    expect(getComputedStyle(descriptionOf(team)).color).toBe(getComputedStyle(team).color)
  })
})

describe('Combobox option groups in a real browser', () => {
  it('draws a heading over the options of each group, aligned with the text of the options', async () => {
    renderInBrowser(stage(<Combobox label="Region" options={regions} defaultOpen />))
    await opened()
    const heading = part('combobox-group-label')
    const firstOfGroup = part('combobox-group').querySelector('[role="option"]') as HTMLElement
    const headingBox = heading.getBoundingClientRect()
    const optionBox = firstOfGroup.getBoundingClientRect()

    expect(headingBox.bottom).toBeLessThanOrEqual(optionBox.top + 1)
    expect(Math.abs(headingBox.left + parseFloat(getComputedStyle(heading).paddingLeft) - (optionBox.left + parseFloat(getComputedStyle(firstOfGroup).paddingLeft)))).toBeLessThanOrEqual(1)
    expect(parseFloat(getComputedStyle(heading).fontSize)).toBeLessThan(parseFloat(getComputedStyle(firstOfGroup).fontSize))
  })

  it('scrolls a tall list with groups and keeps the active option in view while the arrows move through the groups', async () => {
    await page.viewport(1280, 360)
    renderInBrowser(stage(<Combobox label="Region" options={regions} />, 320, 16))
    await userEvent.click(field())
    await opened()

    expect(listbox().scrollHeight).toBeGreaterThan(listbox().clientHeight)

    for (let step = 0; step < regions.length; step += 1) {
      await userEvent.keyboard('{ArrowDown}')
      await frames(2)
      const current = options()[step]

      expect(field().getAttribute('aria-activedescendant')).toBe(current.id)
      expect(inside(current, listbox())).toBe(true)
    }

    expect(listbox().scrollTop).toBeGreaterThan(0)
    expect(window.scrollY).toBe(0)
  })

  it('shows the heading of a group when the arrows come back up to its first option', async () => {
    await page.viewport(1280, 360)
    renderInBrowser(stage(<Combobox label="Region" options={regions} />, 320, 16))
    await userEvent.click(field())
    await opened()

    for (let step = 0; step < 10; step += 1) await userEvent.keyboard('{ArrowDown}')

    await frames(2)

    expect(listbox().scrollTop).toBeGreaterThan(0)

    for (let step = 0; step < 4; step += 1) {
      await userEvent.keyboard('{ArrowUp}')
      await frames(2)
    }

    const target = options().find((option) => option.id === field().getAttribute('aria-activedescendant')) as HTMLElement
    const heading = target.previousElementSibling as HTMLElement

    expect(target.textContent).toBe('Portugal One')
    expect(heading.dataset.slot).toBe('combobox-group-label')
    expect(inside(heading, listbox())).toBe(true)
    expect(inside(target, listbox())).toBe(true)
  })
})

describe('Combobox description and group hooks in a real browser', () => {
  it('takes the gap, the type and the color of the description from their hooks', async () => {
    onRoot({
      '--enchase-combobox-option-description-gap': '9px',
      '--enchase-combobox-option-description-font-size': '13px',
      '--enchase-combobox-option-description-font-weight': '450',
      '--enchase-combobox-option-description-color': 'rgb(1, 2, 3)'
    })
    renderInBrowser(stage(<Combobox label="Plan" options={plans} defaultOpen />, 360))
    await opened()
    const [free] = options()
    const text = labelOf(free).parentElement as HTMLElement

    expect(getComputedStyle(text).rowGap).toBe('9px')
    expect([getComputedStyle(descriptionOf(free)).fontSize, getComputedStyle(descriptionOf(free)).fontWeight, getComputedStyle(descriptionOf(free)).color]).toEqual(['13px', '450', 'rgb(1, 2, 3)'])
  })

  it('takes the padding, the type and the color of the heading of a group from their hooks', async () => {
    onRoot({
      '--enchase-combobox-group-label-padding-block': '7px 3px',
      '--enchase-combobox-group-label-padding-inline': '19px',
      '--enchase-combobox-group-label-font-size': '11px',
      '--enchase-combobox-group-label-font-weight': '700',
      '--enchase-combobox-group-label-line-height': '17px',
      '--enchase-combobox-group-label-color': 'rgb(4, 5, 6)'
    })
    renderInBrowser(stage(<Combobox label="Region" options={regions} defaultOpen />))
    await opened()
    const heading = style('combobox-group-label')

    expect([heading.paddingTop, heading.paddingBottom, heading.paddingLeft, heading.paddingRight]).toEqual(['7px', '3px', '19px', '19px'])
    expect([heading.fontSize, heading.fontWeight, heading.lineHeight, heading.color]).toEqual(['11px', '700', '17px', 'rgb(4, 5, 6)'])
  })

  it('aligns the heading with the padding of the option when only the option hook is set', async () => {
    onRoot({ '--enchase-combobox-option-padding-inline': '23px' })
    renderInBrowser(stage(<Combobox label="Region" options={regions} defaultOpen />))
    await opened()

    expect(style('combobox-group-label').paddingLeft).toBe('23px')
  })
})

const styles = { default: undefined, enchase, material2, material3, shadcn, workbench }

const over = (foreground: string, background: string) => {
  const top = parseComputedColor(foreground)
  const bottom = parseComputedColor(background)
  const mix = (above: number, below: number) => Math.round(above * top.a + below * (1 - top.a))

  return `rgb(${mix(top.r, bottom.r)}, ${mix(top.g, bottom.g)}, ${mix(top.b, bottom.b)})`
}

describe.each(Object.entries(styles))('contrast of the description and of the heading in the %s style', (_name, preset) => {
  it.each([
    ['light', 'comfortable'],
    ['dark', 'comfortable'],
    ['light', 'compact'],
    ['dark', 'compact']
  ] as const)('is at least 4.5:1 in the %s mode, %s, on the list and under the active option', async (mode, density) => {
    if (density === 'compact') document.documentElement.setAttribute('data-density', 'compact')

    renderInBrowser(
      stage(<Combobox label="Plan" options={[...plans.slice(0, 2), ...regions.slice(0, 3)]} defaultOpen />, 360),
      'never',
      mode,
      preset ? { style: preset } : undefined
    )
    await opened()
    await userEvent.click(field())
    await userEvent.keyboard('{ArrowDown}')
    await frames(2)
    const surface = getComputedStyle(listbox()).backgroundColor
    const lit = over(getComputedStyle(options()[0]).backgroundColor, surface)
    const description = getComputedStyle(descriptionOf(options()[0])).color
    const heading = getComputedStyle(part('combobox-group-label')).color

    expect(options()[0].hasAttribute('data-active')).toBe(true)
    expect(contrastRatio(over(description, lit), lit)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(over(description, surface), surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(over(heading, surface), surface)).toBeGreaterThanOrEqual(4.5)
  })
})
