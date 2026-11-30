import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import { DateRangePicker } from '@components/common/DateRangePicker/index.tsx'
import { Input } from '@components/common/Input/index.tsx'
import { Modal } from '@components/common/Modal/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { ptBR } from '@locales/ptBR.ts'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { parseComputedColor } from '../../../support/color.ts'
import { unlessWebkit } from '../../../support/browserSkips.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { onRoot, part, parts, style } from '../../../support/hookProbes.ts'
import { setForcedColors } from '../../../support/media.ts'
import { frames, waitForSettled } from '../../../support/settle.ts'

import type { ReactElement } from 'react'
import type { DateRange } from '@utils/calendarDate.ts'

const first = () => document.querySelector<HTMLInputElement>('[data-slot="date-range-picker-input"][data-edge="start"]') as HTMLInputElement

const last = () => document.querySelector<HTMLInputElement>('[data-slot="date-range-picker-input"][data-edge="end"]') as HTMLInputElement

const control = () => part('date-range-picker-control')

const toggle = () => part('date-range-picker-toggle') as HTMLButtonElement

const popup = () => document.body.querySelector<HTMLElement>('[data-slot="popover-content"]')

const dayOf = (date: string) => document.body.querySelector<HTMLElement>(`[data-slot="date-picker-calendar-day"][data-date="${date}"]`) as HTMLElement

const before = (date: string) => getComputedStyle(dayOf(date), '::before')

const numberOf = (date: string) => dayOf(date).querySelector('[data-slot="date-picker-calendar-day-number"]') as HTMLElement

const opened = () => expect.poll(() => popup()?.getAttribute('data-state')).toBe('open')

const closed = () => expect.poll(popup).toBeNull()

const stage = (ui: ReactElement, top = 120, left = 300, width = 320) => <div style={{ position: 'absolute', top, left, width }}>{ui}</div>

const rect = (element: Element | null | undefined) => (element as Element).getBoundingClientRect()

const open = async () => {
  await userEvent.click(toggle())
  await opened()
}

const october: DateRange = { start: '2026-10-10', end: '2026-10-20' }

const rtl = (ui: ReactElement) => (
  <div dir="rtl">
    <UIProvider locale={{ ...ptBR, dir: 'rtl' }} motion={{ mode: 'never' }}>
      {ui}
    </UIProvider>
  </div>
)

afterEach(async () => {
  document.documentElement.removeAttribute('style')
  await setForcedColors('none')
  await page.viewport(1280, 800)
})

describe('the field of the DateRangePicker in a real browser', () => {
  it('draws the field as tall as an Input, with the two dates and the button inside it', () => {
    renderInBrowser(
      <div style={{ display: 'grid', gap: 24, padding: 24, width: 400 }}>
        <Input label="Nome" fullWidth />
        <DateRangePicker label="Período" fullWidth defaultValue={october} />
      </div>
    )
    const reference = rect(part('input-outline'))
    const outline = rect(part('date-range-picker-outline'))
    const box = rect(control())
    const button = rect(toggle())

    expect(outline.height).toBe(reference.height)
    expect(outline.width).toBe(reference.width)
    expect(button.width).toBe(32)
    expect(Math.abs(box.right - 8 - button.right)).toBeLessThanOrEqual(1)
    expect(Math.abs(box.top + box.height / 2 - (button.top + button.height / 2))).toBeLessThanOrEqual(1)
    expect(rect(first()).right).toBeLessThanOrEqual(rect(last()).left)
    expect(rect(last()).right - parseFloat(getComputedStyle(last()).paddingRight)).toBeLessThanOrEqual(button.left)
  })

  it('shows both dates whole in a container of 320 px, with no horizontal scroll', async () => {
    await page.viewport(320, 640)
    renderInBrowser(
      <div style={{ padding: 16 }}>
        <DateRangePicker label="Período" fullWidth defaultValue={october} labelPlacement="stacked" />
      </div>
    )

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
    expect(rect(control()).right).toBeLessThanOrEqual(304.5)

    for (const input of [first(), last()]) {
      expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth)
      expect(input.clientWidth).toBeGreaterThan(90)
    }
  })

  it('takes the size of its content in a row, as wide as the minimum, and fits a container of 320 px', () => {
    renderInBrowser(
      <div style={{ display: 'flex', width: 320 }}>
        <DateRangePicker label="Período" defaultValue={october} labelPlacement="stacked" />
      </div>
    )

    expect(rect(control()).width).toBeGreaterThanOrEqual(299)
    expect(rect(control()).width).toBeLessThanOrEqual(320)
    expect(rect(part('date-range-picker')).right).toBeLessThanOrEqual(320.5)
  })

  it('shrinks with its container, and never spills out of one that is narrower than the minimum', () => {
    renderInBrowser(
      <div style={{ display: 'flex', width: 180, overflow: 'visible' }}>
        <DateRangePicker label="Período" defaultValue={october} labelPlacement="stacked" />
      </div>
    )

    expect(rect(part('date-range-picker')).width).toBeLessThanOrEqual(180)
    expect(rect(control()).width).toBeLessThanOrEqual(180)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
  })

  it('keeps the minimum width of the fields as the base of its own, and follows the hook of its own', () => {
    onRoot({ '--enchase-input-min-width': '240px' })
    renderInBrowser(
      <div style={{ display: 'flex', width: 600 }}>
        <DateRangePicker label="Período" labelPlacement="stacked" />
      </div>
    )

    expect(rect(control()).width).toBe(360)
    onRoot({ '--enchase-date-range-picker-min-width': '280px' })

    expect(rect(control()).width).toBe(280)
  })

  it('lets a click on the text of either field reach it, and not the invisible layer that holds the button', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" labelPlacement="stacked" />))

    await userEvent.click(first(), { position: { x: 12, y: rect(first()).height / 2 } })

    expect(first()).toHaveFocus()
    expect(popup()).toBeNull()

    await userEvent.click(last(), { position: { x: 12, y: rect(last()).height / 2 } })

    expect(last()).toHaveFocus()
    expect(document.elementFromPoint(rect(last()).left + 12, rect(last()).top + rect(last()).height / 2)).toBe(last())
  })

  it('goes from the first field to the second and to the button with Tab, and back with Shift+Tab', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" labelPlacement="stacked" />))
    await userEvent.tab()

    expect(first()).toHaveFocus()
    await userEvent.tab()
    expect(last()).toHaveFocus()
    await userEvent.tab()
    expect(toggle()).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(last()).toHaveFocus()
  })

  it('floats the label when either field has a date or the focus, and opens the notch of the outline for it', async () => {
    renderInBrowser(
      <div style={{ display: 'grid', gap: 24, padding: 24, width: 400 }}>
        <DateRangePicker label="Vazio" labelPlacement="floating" />
        <DateRangePicker label="Cheio" defaultValue={{ start: '2026-10-10', end: null }} labelPlacement="floating" />
      </div>
    )
    const [empty, filled] = [0, 1].map((index) => part('date-range-picker-label', index).getBoundingClientRect())
    const [emptyOutline, filledOutline] = [0, 1].map((index) => part('date-range-picker-outline', index).getBoundingClientRect())
    const notch = (index: number) => getComputedStyle(part('date-range-picker-outline', index).querySelector('legend') as Element).maxWidth

    expect(empty.top - emptyOutline.top).toBeGreaterThan(filled.top - filledOutline.top + 10)
    expect(notch(0)).toBe('0.01px')
    expect(notch(1)).not.toBe('0.01px')

    await userEvent.click(parts('date-range-picker-input')[1] as HTMLElement)

    await expect.poll(() => notch(0)).not.toBe('0.01px')
    await expect.poll(() => part('date-range-picker-label', 0).getBoundingClientRect().top - rect(part('date-range-picker-outline', 0)).top).toBeLessThan(filled.top - filledOutline.top + 1)
  })

  it('hides the separator while a floating label is alone in the field, and shows it with a date or with the focus', async () => {
    renderInBrowser(<div style={{ padding: 24, width: 400 }}><DateRangePicker label="Período" labelPlacement="floating" /></div>)

    expect(style('date-range-picker-separator').opacity).toBe('0')

    await userEvent.click(first())
    await expect.poll(() => style('date-range-picker-separator').opacity).toBe('1')
  })

  it('draws the border, the width and the corners of the outline as the Input does, also with the error', () => {
    renderInBrowser(
      <div style={{ display: 'grid', gap: 24, padding: 24, width: 400 }}>
        <Input label="Nome" fullWidth error="Errado" />
        <DateRangePicker label="Período" fullWidth error="Errado" />
      </div>
    )
    const read = (name: string) => [getComputedStyle(part(name)).borderTopColor, getComputedStyle(part(name)).borderTopWidth, getComputedStyle(part(name)).borderTopLeftRadius]

    expect(read('date-range-picker-outline')).toEqual(read('input-outline'))
  })

  it('draws the focus border and the focus ring of the Input when either field has the focus', async () => {
    renderInBrowser(
      <div style={{ display: 'grid', gap: 24, padding: 24, width: 400 }}>
        <Input label="Nome" fullWidth />
        <DateRangePicker label="Período" fullWidth />
      </div>
    )

    const read = (name: string) => [style(name).borderTopColor, style(name).borderTopWidth, style(name).boxShadow]

    document.querySelector<HTMLInputElement>('[data-slot="input-field"]')?.focus()
    await waitForSettled(() => part('input-outline'))

    const reference = read('input-outline')

    first().focus()
    await expect.poll(() => read('date-range-picker-outline')).toEqual(reference)
    last().focus()
    await expect.poll(() => read('date-range-picker-outline')).toEqual(reference)
  })

  it('dims the disabled field and its button as the Input does', () => {
    renderInBrowser(
      <div style={{ display: 'grid', gap: 24, padding: 24, width: 400 }}>
        <Input label="Nome" fullWidth disabled />
        <DateRangePicker label="Período" fullWidth disabled />
      </div>
    )

    expect(style('date-range-picker-outline').opacity).toBe(style('input-outline').opacity)
    expect(toggle()).toBeDisabled()
    expect(getComputedStyle(toggle()).cursor).toBe('not-allowed')
    expect(getComputedStyle(first()).cursor).toBe('not-allowed')
  })

  it.each(['floating', 'stacked', 'start'] as const)('passes the contrast checks of axe, label included, when it is disabled in the light theme with the label %s', async (labelPlacement) => {
    document.body.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.style.color = 'var(--enchase-color-text-primary)'
    renderInBrowser(stage(<DateRangePicker label="Período" disabled defaultValue={october} labelPlacement={labelPlacement} />), 'never', 'light')
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
    expect(part('date-range-picker')).toHaveAttribute('aria-disabled', 'true')
  })

  it('keeps the label of a field that is read-only, required or with an error under the contrast checks of axe', async () => {
    document.body.style.backgroundColor = 'var(--enchase-color-background)'
    document.body.style.color = 'var(--enchase-color-text-primary)'
    renderInBrowser(
      <div style={{ display: 'grid', gap: 24, padding: 24, width: 400 }}>
        <DateRangePicker label="Somente leitura" readOnly defaultValue={october} labelPlacement="stacked" />
        <DateRangePicker label="Obrigatório" required labelPlacement="stacked" />
        <DateRangePicker label="Com erro" error="Errado" labelPlacement="stacked" />
      </div>,
      'never',
      'light'
    )
    await waitForSettled(() => document.body)

    expect(document.querySelector('[aria-disabled]')).toBeNull()
    expect(await accessibilityViolations(document.body)).toEqual([])
  })

  it('paints the fill behind the text, so that a filled variant does not cover the dates', () => {
    renderInBrowser(stage(<DateRangePicker label="Período" variant="filled" defaultValue={october} />))
    const box = rect(first())
    const hit = document.elementFromPoint(box.left + 30, box.top + box.height / 2)

    expect(hit).toBe(first())
    expect(getComputedStyle(part('date-range-picker-fill')).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(part('date-range-picker-fill')).zIndex).toBe('-1')
  })
})

describe('the popup of the DateRangePicker in a real browser', () => {
  it('opens under the field, on its start edge and clear of it, with one calendar', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={october} />))
    await open()
    const anchor = rect(control())
    const box = rect(popup())

    expect(popup()).toHaveAttribute('data-placement', 'bottom-start')
    expect(box.top - anchor.bottom).toBeGreaterThanOrEqual(3)
    expect(box.top - anchor.bottom).toBeLessThanOrEqual(6)
    expect(Math.abs(box.left - anchor.left)).toBeLessThanOrEqual(1)
    expect(popup()?.querySelectorAll('[role="grid"]')).toHaveLength(1)
  })

  it('opens above the field when there is no room below it', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={october} />, 600))
    await open()

    expect(popup()?.getAttribute('data-placement')).toMatch(/^top/)
    expect(rect(popup()).bottom).toBeLessThanOrEqual(rect(control()).top)
    expect(rect(popup()).top).toBeGreaterThanOrEqual(0)
  })

  it('stays inside the window next to the right edge, the left edge and the top edge', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={october} />, 10, 1000, 270))
    await open()

    expect(rect(popup()).right).toBeLessThanOrEqual(1280)
    expect(rect(popup()).left).toBeGreaterThanOrEqual(0)
    expect(rect(popup()).top).toBeGreaterThanOrEqual(0)
  })

  it('stays inside the window next to the left edge', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={october} />, 120, 0, 270))
    await open()

    expect(rect(popup()).left).toBeGreaterThanOrEqual(0)
    expect(rect(popup()).right).toBeLessThanOrEqual(1280)
  })

  it('stays inside a narrow screen', async () => {
    await page.viewport(320, 640)
    renderInBrowser(
      <div style={{ padding: 16 }}>
        <DateRangePicker label="Período" defaultValue={october} fullWidth />
      </div>
    )
    await open()

    expect(rect(popup()).left).toBeGreaterThanOrEqual(0)
    expect(rect(popup()).right).toBeLessThanOrEqual(320)
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  })

  it('follows the field when the page scrolls', async () => {
    renderInBrowser(<div style={{ minHeight: 3000 }}>{stage(<DateRangePicker label="Período" defaultValue={october} />, 200)}</div>)
    window.scrollTo(0, 0)
    await open()
    const gap = rect(popup()).top - rect(control()).bottom

    window.scrollTo(0, 60)
    await expect.poll(() => Math.round(rect(control()).top)).toBeLessThan(200)
    await expect.poll(() => Math.abs(rect(popup()).top - rect(control()).bottom - gap)).toBeLessThanOrEqual(1)
    window.scrollTo(0, 0)
  })

  it('opens on the start edge of a right-to-left page, and mirrors the field', async () => {
    renderInBrowser(rtl(stage(<DateRangePicker label="Período" defaultValue={october} />)))
    await open()

    expect(Math.abs(rect(popup()).right - rect(control()).right)).toBeLessThanOrEqual(1)
    expect(popup()).toHaveAttribute('dir', 'rtl')
    expect(Math.abs(rect(part('date-range-picker-outline')).left + 8 - rect(toggle()).left)).toBeLessThanOrEqual(1)
    expect(rect(first()).left).toBeGreaterThan(rect(last()).left)
  })
})

describe('the focus of the DateRangePicker in a real browser', () => {
  it('puts the focus on the day of the start when it opens, with no ring after a click', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={october} />))
    await open()

    await expect.poll(() => document.activeElement).toBe(dayOf('2026-10-10'))
    expect(dayOf('2026-10-10').matches(':focus-visible')).toBe(false)
  })

  it('puts the focus on the day, with a ring, when it opens from the keyboard', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={october} />))
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()

    expect(toggle()).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await opened()

    await expect.poll(() => document.activeElement).toBe(dayOf('2026-10-10'))
    expect(dayOf('2026-10-10').matches(':focus-visible')).toBe(true)
    expect(getComputedStyle(numberOf('2026-10-10')).outlineStyle).toBe('solid')
  })

  it('moves the focus with the arrows, Home, End, Page Up and Page Down, and brings the day into view', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: null }} firstDayOfWeek={0} />))
    await open()
    await expect.poll(() => document.activeElement).toBe(dayOf('2026-10-14'))

    const focused = () => (document.activeElement as HTMLElement).dataset.date

    await userEvent.keyboard('{ArrowRight}')
    expect(focused()).toBe('2026-10-15')
    await userEvent.keyboard('{ArrowDown}')
    expect(focused()).toBe('2026-10-22')
    await userEvent.keyboard('{ArrowLeft}')
    expect(focused()).toBe('2026-10-21')
    await userEvent.keyboard('{ArrowUp}')
    expect(focused()).toBe('2026-10-14')
    await userEvent.keyboard('{Home}')
    expect(focused()).toBe('2026-10-11')
    await userEvent.keyboard('{End}')
    expect(focused()).toBe('2026-10-17')
    await userEvent.keyboard('{PageDown}')
    expect(focused()).toBe('2026-11-17')
    await userEvent.keyboard('{PageUp}')
    expect(focused()).toBe('2026-10-17')

    const box = rect(document.activeElement)
    const body = rect(popup())

    expect(box.top).toBeGreaterThanOrEqual(body.top)
    expect(box.bottom).toBeLessThanOrEqual(body.bottom)
  })

  it('chooses a range with the keyboard, writes both dates and gives the focus back to the button', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} />))
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await opened()
    await expect.poll(() => document.activeElement).toBe(dayOf('2026-10-15'))
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{Enter}')
    await closed()

    expect(first()).toHaveValue('15/10/2026')
    expect(last()).toHaveValue('23/10/2026')
    expect(toggle()).toHaveFocus()
  })

  it('starts a range with Space, finishes it with Enter and keeps the calendar open in between', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: '2026-10-16' }} />))
    await open()
    await expect.poll(() => document.activeElement).toBe(dayOf('2026-10-15'))
    await userEvent.keyboard('{ArrowDown} ')

    expect(first()).toHaveValue('22/10/2026')
    expect(last()).toHaveValue('')
    expect(popup()).not.toBeNull()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    await closed()

    expect(last()).toHaveValue('23/10/2026')
  })

  it('closes with Escape and gives the focus back to the button, keeping a start that was chosen', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" />))
    await open()
    await userEvent.click(dayOf(`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`))
    await userEvent.keyboard('{Escape}')
    await closed()

    expect(toggle()).toHaveFocus()
    expect(first().value).not.toBe('')
    expect(last()).toHaveValue('')
  })

  it('closes when a field is clicked, so that a date can be typed there', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" labelPlacement="stacked" />))
    await open()
    await userEvent.click(last())
    await closed()

    expect(last()).toHaveFocus()
  })

  it('reads the typed dates when the fields are left, and shows them in the calendar that opens next', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" labelPlacement="stacked" />))
    await userEvent.click(first())
    await userEvent.keyboard('09032027')
    await userEvent.tab()
    await userEvent.keyboard('12032027')
    await userEvent.tab()

    expect(first()).toHaveValue('09/03/2027')
    expect(last()).toHaveValue('12/03/2027')
    await open()
    await expect.poll(() => document.activeElement).toBe(dayOf('2027-03-09'))
    expect(dayOf('2027-03-11')).toHaveAttribute('data-range', 'middle')
  })

  it('draws the border of the focus as thick as the Input does, from its own outline, and none on the button until it has the focus', async () => {
    renderInBrowser(
      <div style={{ display: 'grid', gap: 24, padding: 24, width: 400 }}>
        <Input label="Nome" fullWidth />
        <DateRangePicker label="Período" fullWidth />
      </div>
    )
    await userEvent.tab()
    await waitForSettled(() => part('input-outline'))

    const reference = style('input-outline').borderTopWidth

    await userEvent.tab()

    expect(first()).toHaveFocus()
    await waitForSettled(() => part('date-range-picker-outline'))
    expect(style('date-range-picker-outline').borderTopWidth).toBe(reference)
    expect(getComputedStyle(toggle()).outlineStyle).toBe('none')

    await userEvent.tab()
    await userEvent.tab()

    expect(toggle()).toHaveFocus()
    expect(getComputedStyle(toggle()).outlineStyle).toBe('solid')
  })
})

describe('the range of the DateRangePicker in a real browser', () => {
  it('draws the band from the start to the end, half on the ends and whole in the middle, connected from day to day', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} />))
    await open()

    const cell = rect(dayOf('2026-10-15'))
    const band = (date: string) => ({ width: parseFloat(before(date).width), left: parseFloat(before(date).left) })

    expect(band('2026-10-15').width).toBeCloseTo(cell.width, 0)
    expect(band('2026-10-14').width).toBeCloseTo(cell.width / 2, 0)
    expect(band('2026-10-16').width).toBeCloseTo(cell.width / 2, 0)
    expect(band('2026-10-14').left).toBeCloseTo(cell.width / 2, 0)
    expect(band('2026-10-16').left).toBe(0)
    expect(before('2026-10-15').backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(before('2026-10-14').backgroundColor).toBe(before('2026-10-15').backgroundColor)
    expect(parseFloat(before('2026-10-15').height)).toBe(rect(numberOf('2026-10-15')).height)
  })

  it('draws no band for a day alone, for a lone start and outside the range', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-14' }} />))
    await open()

    expect(parseFloat(before('2026-10-14').width)).toBe(0)
    expect(getComputedStyle(dayOf('2026-10-13'), '::before').content).toBe('none')
  })

  it('draws no band for a start that has no end yet', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: null }} />))
    await open()

    expect(parseFloat(before('2026-10-14').width)).toBe(0)
  })

  it('fills the end day and the start day like a day that is selected, and leaves the middle days with the band only', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} />))
    await open()
    const fill = (date: string) => getComputedStyle(numberOf(date)).backgroundColor

    expect(fill('2026-10-14')).not.toBe('rgba(0, 0, 0, 0)')
    expect(fill('2026-10-16')).toBe(fill('2026-10-14'))
    expect(fill('2026-10-15')).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(numberOf('2026-10-15')).borderTopColor).toBe('rgba(0, 0, 0, 0)')
  })

  it.each(['light', 'dark'] as const)('reads the middle days over the band in %s mode, and the ends over their fill', async (mode) => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} />), 'never', mode)
    await expect.poll(() => document.documentElement.getAttribute('data-theme')).toBe(mode)
    await open()
    await frames(3)

    const text = (date: string) => getComputedStyle(numberOf(date)).color
    const band = before('2026-10-15').backgroundColor

    expect(parseComputedColor(band).a).toBe(1)
    expect(contrastRatio(text('2026-10-15'), band)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(text('2026-10-14'), getComputedStyle(numberOf('2026-10-14')).backgroundColor)).toBeGreaterThanOrEqual(4.5)
  })

  it('draws the preview from the start to the day under the pointer, lighter than the range, and only as far as that day', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: null }} />))
    await open()
    await userEvent.hover(dayOf('2026-10-17'))

    await expect.poll(() => dayOf('2026-10-17').getAttribute('data-range-preview')).toBe('end')

    expect(['2026-10-13', '2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18'].map((date) => dayOf(date).getAttribute('data-range-preview'))).toEqual([null, 'start', 'middle', 'middle', 'end', null])
    expect(parseFloat(before('2026-10-15').width)).toBeCloseTo(rect(dayOf('2026-10-15')).width, 0)
    expect(parseFloat(before('2026-10-17').width)).toBeCloseTo(rect(dayOf('2026-10-17')).width / 2, 0)
    expect(parseFloat(before('2026-10-15').opacity)).toBeLessThan(1)
    expect(getComputedStyle(numberOf('2026-10-17')).borderTopColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(dayOf('2026-10-16')).toHaveAttribute('aria-selected', 'false')

    await userEvent.hover(dayOf('2026-10-20'))
    await expect.poll(() => dayOf('2026-10-20').getAttribute('data-range-preview')).toBe('end')
    expect(dayOf('2026-10-17').getAttribute('data-range-preview')).toBe('middle')
  })

  it('takes the preview away when the pointer leaves the calendar, and shows none for an earlier day', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: null }} />))
    await open()
    await userEvent.hover(dayOf('2026-10-12'))
    await frames(2)

    expect(popup()?.querySelector('[data-range-preview]')).toBeNull()

    await userEvent.hover(dayOf('2026-10-17'))
    await expect.poll(() => popup()?.querySelectorAll('[data-range-preview]').length).toBe(4)
    await userEvent.hover(document.body, { position: { x: 5, y: 5 } })
    await expect.poll(() => popup()?.querySelectorAll('[data-range-preview]').length).toBe(0)
  })

  it('follows the focus with the preview while the keys move it', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: null }} />))
    await open()
    await expect.poll(() => document.activeElement).toBe(dayOf('2026-10-14'))
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')

    expect(['2026-10-14', '2026-10-15', '2026-10-16'].map((date) => dayOf(date).getAttribute('data-range-preview'))).toEqual(['start', 'middle', 'end'])
  })

  it('mirrors the band on a right-to-left page: the start day is joined to the days that come after it, on its left', async () => {
    renderInBrowser(rtl(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} />)))
    await open()

    const cell = rect(dayOf('2026-10-14'))
    const band = rect(dayOf('2026-10-14')).left + parseFloat(before('2026-10-14').left)

    expect(parseFloat(before('2026-10-14').width)).toBeCloseTo(cell.width / 2, 0)
    expect(rect(dayOf('2026-10-15')).left).toBeLessThan(cell.left)
    expect(band).toBeCloseTo(cell.left, 0)
  })

  const forced = unlessWebkit('forcedColors') ? it : it.skip

  forced('draws the band as two lines in forced colors, where the fill is gone', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} />))
    await setForcedColors('active')
    await open()

    expect(before('2026-10-15').borderTopStyle).toBe('solid')
    expect(before('2026-10-15').borderBottomStyle).toBe('solid')
    expect(parseFloat(before('2026-10-15').borderTopWidth)).toBeGreaterThanOrEqual(1)
  })

  it('keeps a day that is disabled inside the range with the text of a disabled day, marked as part of the range', async () => {
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} isDateDisabled={(date) => date === '2026-10-15'} />))
    await open()

    expect(dayOf('2026-10-15')).toHaveAttribute('aria-disabled', 'true')
    expect(dayOf('2026-10-15')).toHaveAttribute('data-range', 'middle')
    expect(getComputedStyle(numberOf('2026-10-15')).color).not.toBe(getComputedStyle(numberOf('2026-10-14')).color)
    expect(parseFloat(before('2026-10-15').width)).toBeCloseTo(rect(dayOf('2026-10-15')).width, 0)
  })
})

describe('DateRangePicker from its hooks', () => {
  it('takes the corners, the separator and the messages of the field from their own hooks', () => {
    onRoot({
      '--enchase-date-range-picker-control-radius': '11px',
      '--enchase-date-range-picker-separator-color': 'rgb(1, 2, 3)',
      '--enchase-date-range-picker-separator-gap': '10px',
      '--enchase-date-range-picker-error-font-size': '15px',
      '--enchase-date-range-picker-error-font-weight': '650',
      '--enchase-date-range-picker-helper-font-size': '13px'
    })
    renderInBrowser(
      <>
        <DateRangePicker label="Período" error="Errado" />
        <DateRangePicker label="Outro" helperText="Dica" />
      </>
    )

    expect([style('date-range-picker-outline').borderTopLeftRadius, style('date-range-picker-fill').borderTopLeftRadius]).toEqual(['11px', '11px'])
    expect([style('date-range-picker-separator').color, style('date-range-picker-separator').paddingLeft]).toEqual(['rgb(1, 2, 3)', '10px'])
    expect([style('date-range-picker-error').fontSize, style('date-range-picker-error').fontWeight, style('date-range-picker-helper').fontSize]).toEqual(['15px', '650', '13px'])
  })

  it('follows the hooks of the DatePicker when its own are not set, and lets its own win', async () => {
    onRoot({
      '--enchase-date-picker-control-radius': '7px',
      '--enchase-date-picker-error-font-size': '17px',
      '--enchase-date-picker-toggle-color': 'rgb(9, 8, 7)',
      '--enchase-date-picker-toggle-radius': '6px'
    })
    renderInBrowser(<DateRangePicker label="Período" error="Errado" />)

    expect(style('date-range-picker-outline').borderTopLeftRadius).toBe('7px')
    expect(style('date-range-picker-error').fontSize).toBe('17px')
    expect([style('date-range-picker-toggle').color, style('date-range-picker-toggle').borderTopLeftRadius]).toEqual(['rgb(9, 8, 7)', '6px'])

    onRoot({ '--enchase-date-range-picker-control-radius': '3px', '--enchase-date-range-picker-toggle-color': 'rgb(1, 1, 1)' })

    expect(style('date-range-picker-outline').borderTopLeftRadius).toBe('3px')
    await expect.poll(() => style('date-range-picker-toggle').color).toBe('rgb(1, 1, 1)')
  })

  it('takes the colors of the button from their hooks, also under the pointer and when disabled', async () => {
    onRoot({ '--enchase-date-range-picker-toggle-color-hover': 'rgb(4, 5, 6)', '--enchase-date-range-picker-toggle-color-disabled': 'rgb(7, 8, 9)', '--enchase-date-range-picker-toggle-radius': '9px' })
    renderInBrowser(
      <>
        <DateRangePicker label="Período" />
        <DateRangePicker label="Outro" disabled />
      </>
    )

    expect(style('date-range-picker-toggle').borderTopLeftRadius).toBe('9px')

    await userEvent.hover(part('date-range-picker-toggle'))
    await expect.poll(() => style('date-range-picker-toggle').color).toBe('rgb(4, 5, 6)')
    expect(style('date-range-picker-toggle', 1).color).toBe('rgb(7, 8, 9)')
  })

  it('takes the band, the text of the days of the range and the preview from their hooks', async () => {
    onRoot({
      '--enchase-date-range-picker-calendar-background-range': 'rgb(10, 20, 30)',
      '--enchase-date-range-picker-calendar-color-range': 'rgb(200, 210, 220)',
      '--enchase-date-range-picker-calendar-background-preview': 'rgb(40, 50, 60)',
      '--enchase-date-range-picker-calendar-opacity-preview': '0.25',
      '--enchase-date-range-picker-calendar-border-color-preview': 'rgb(70, 80, 90)'
    })
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} />))
    await open()

    expect(before('2026-10-15').backgroundColor).toBe('rgb(10, 20, 30)')
    expect(getComputedStyle(numberOf('2026-10-15')).color).toBe('rgb(200, 210, 220)')

    await userEvent.click(dayOf('2026-10-20'))
    await userEvent.hover(dayOf('2026-10-23'))
    await expect.poll(() => dayOf('2026-10-23').getAttribute('data-range-preview')).toBe('end')

    expect(before('2026-10-22').backgroundColor).toBe('rgb(40, 50, 60)')
    expect(before('2026-10-22').opacity).toBe('0.25')
    expect(getComputedStyle(numberOf('2026-10-23')).borderTopColor).toBe('rgb(70, 80, 90)')
  })

  it('makes the band follow the size of the day of the calendar of the date picker', async () => {
    onRoot({ '--enchase-date-picker-calendar-day-inner-size': '28px' })
    renderInBrowser(stage(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-14', end: '2026-10-16' }} />))
    await open()

    expect(parseFloat(before('2026-10-15').height)).toBe(28)
  })

  it('eases the color of the field for as long as the hooks say', () => {
    onRoot({ '--enchase-date-range-picker-duration': '0.4s', '--enchase-date-range-picker-ease': 'linear' })
    renderInBrowser(stage(<DateRangePicker label="Período" />), 'auto')
    const list = (value: string) => value.split(',').map((item) => item.trim())

    expect(list(style('date-range-picker-label').transitionDuration)).toEqual(['0.4s', '0.4s'])
    expect(list(style('date-range-picker-label').transitionTimingFunction)).toEqual(['linear', 'linear'])
    expect(style('date-range-picker-outline').transitionDuration).toBe('0.4s')
    expect(list(style('date-range-picker-toggle').transitionDuration)).toEqual(['0.4s', '0.4s'])
  })

  it('follows the hit size of the page in the button and in the room that the field leaves for it', () => {
    onRoot({ '--enchase-hit-size': '48px' })
    renderInBrowser(stage(<DateRangePicker label="Período" />))

    expect(rect(toggle()).width).toBe(48)
    expect(parseFloat(style('date-range-picker-input', 1).paddingRight)).toBe(64)
  })
})

describe('DateRangePicker inside a modal in a real browser', () => {
  it('opens above the modal with the focus on its day, and closes with Escape before the modal does', async () => {
    renderInBrowser(
      <Modal open onClose={() => undefined} title="Agenda">
        <DateRangePicker label="Período" defaultValue={october} />
      </Modal>
    )
    await open()
    await expect.poll(() => document.activeElement).toBe(dayOf('2026-10-10'))

    const box = rect(dayOf('2026-10-10'))

    expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('[data-slot="popover-content"]')).toBe(popup())
    await userEvent.keyboard('{Escape}')
    await closed()

    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
    expect(toggle()).toHaveFocus()
  })
})
