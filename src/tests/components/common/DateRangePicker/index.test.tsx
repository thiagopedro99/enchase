import { describePortalContainerContract } from '@tests/shared/contracts/portalContainerContract.tsx'
import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createRef, useState } from 'react'
import { render } from '@testing-library/react'
import { axe } from '@tests/axe.ts'

import { DateRangePicker } from '@components/common/DateRangePicker/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { Modal } from '@components/common/Modal/index.tsx'
import { ptBR } from '@locales/ptBR.ts'
import { en } from '@locales/en.ts'

import type { DateRange } from '@utils/calendarDate.ts'

const start = () => screen.getByRole('textbox', { name: 'Data inicial' }) as HTMLInputElement

const end = () => screen.getByRole('textbox', { name: 'Data final' }) as HTMLInputElement

const toggle = () => screen.getByRole('button', { name: 'Abrir calendário' })

const dialog = () => screen.getByRole('dialog', { name: 'Escolher período' })

const dayOf = (date: string) => dialog().querySelector(`[data-date="${date}"]`) as HTMLElement

const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

const wholePage = () => axe(document.body, { rules: { region: { enabled: false } } })

const hiddenValues = (name: string) => [...document.querySelectorAll<HTMLInputElement>(`input[type="hidden"][name="${name}"]`)].map((input) => input.value)

const parts = (...dates: string[]) => dates.map((date) => dayOf(date).getAttribute('data-range'))

const previews = (...dates: string[]) => dates.map((date) => dayOf(date).getAttribute('data-range-preview'))

const empty: DateRange = { start: null, end: null }

const october: DateRange = { start: '2026-10-10', end: '2026-10-20' }

const openCalendar = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(toggle())
  await screen.findByRole('dialog')
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 9, 28, 12))
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describePortalContainerContract({
  name: 'DateRangePicker',
  slot: 'popover-content',
  render: (container) => <DateRangePicker label="Date" open container={container} onOpenChange={vi.fn()} />
})

describe('DateRangePicker', () => {
  it('is a group named by its label, with two text fields named for each end and a button that opens the calendar', () => {
    renderWithProviders(<DateRangePicker label="Período" />)

    expect(screen.getByRole('group', { name: 'Período' })).toHaveAttribute('data-slot', 'date-range-picker')
    expect(start()).toHaveAttribute('type', 'text')
    expect(end()).toHaveAttribute('type', 'text')
    expect(start()).toHaveAttribute('autocomplete', 'off')
    expect(start()).not.toHaveAttribute('role')
    expect(toggle()).toHaveAttribute('type', 'button')
    expect(toggle()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('names the group by ariaLabel when there is no visible label, and by the label when there are both', () => {
    const { unmount } = renderWithProviders(<DateRangePicker ariaLabel="Datas da viagem" />)

    expect(screen.getByRole('group', { name: 'Datas da viagem' })).toBeInTheDocument()
    unmount()

    renderWithProviders(<DateRangePicker label="Período" ariaLabel="Datas da viagem" />)

    expect(screen.getByRole('group', { name: 'Período' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Datas da viagem' })).not.toBeInTheDocument()
  })

  it('focuses the first field when the label is pressed', async () => {
    renderWithProviders(<DateRangePicker label="Período" labelPlacement="stacked" />)

    await userEvent.setup().click(screen.getByText('Período'))

    expect(start()).toHaveFocus()
  })

  it('names the fields and the calendar from the texts of the language, and from the labels of the user', async () => {
    const { unmount } = renderWithProviders(<DateRangePicker label="Period" />, { locale: en })

    expect(screen.getByRole('textbox', { name: 'Start date' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'End date' })).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Open calendar' }))
    expect(await screen.findByRole('dialog', { name: 'Choose date range' })).toBeInTheDocument()
    unmount()

    renderWithProviders(<DateRangePicker label="Período" labels={{ startDate: 'Desde', endDate: 'Hasta', chooseRange: 'Elegir período' }} />)

    expect(screen.getByRole('textbox', { name: 'Desde' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Hasta' })).toBeInTheDocument()
    await userEvent.setup().click(toggle())
    expect(await screen.findByRole('dialog', { name: 'Elegir período' })).toBeInTheDocument()
  })

  it('falls back to the English texts for a language that is not pt-BR', () => {
    renderWithProviders(<DateRangePicker label="Período" />, { locale: { ...en, locale: 'de' } })

    expect(screen.getByRole('textbox', { name: 'Start date' })).toBeInTheDocument()
  })

  it('marks the parts with slots and lets the classes and styles of the user win', async () => {
    renderWithProviders(<DateRangePicker label="Período" wrapperClassName="mine" wrapperStyle={{ color: 'red' }} popupClassName="popup" popupStyle={{ opacity: 0.9 }} labelPlacement="floating" />)

    const root = screen.getByRole('group')

    expect(root).toHaveClass('mine')
    expect(root).toHaveStyle({ color: 'rgb(255, 0, 0)' })
    expect(root).toHaveAttribute('data-slot', 'date-range-picker')

    for (const part of ['control', 'label', 'separator', 'outline', 'toggle']) expect(root.querySelector(`[data-slot="date-range-picker-${part}"]`), part).not.toBeNull()

    expect(root.querySelectorAll('[data-slot="date-range-picker-input"]')).toHaveLength(2)

    await userEvent.setup().click(toggle())

    const popup = (await screen.findByRole('dialog')).closest('[data-slot="popover-content"]') as HTMLElement

    expect(popup).toHaveClass('popup')
    expect(popup).toHaveStyle({ opacity: '0.9' })
    expect(popup.querySelector('[data-slot="date-range-picker-calendar"]')).not.toBeNull()
  })

  it('gives the ref to the first field, endRef to the second and the id to the group', () => {
    const first = createRef<HTMLInputElement>()
    const second = createRef<HTMLInputElement>()

    renderWithProviders(<DateRangePicker label="Período" ref={first} endRef={second} id="trip" />)

    expect(first.current).toBe(start())
    expect(second.current).toBe(end())
    expect(screen.getByRole('group')).toHaveAttribute('id', 'trip')
    expect(start()).toHaveAttribute('id', 'trip-start')
    expect(end()).toHaveAttribute('id', 'trip-end')
  })

  it('writes both dates the way the language does, with the separator hidden from assistive technologies', () => {
    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} />)

    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('20/10/2026')
    expect(screen.getByRole('group').querySelector('[data-slot="date-range-picker-separator"]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('reads a range that is out of order in order, and a lone end as the start', () => {
    const { unmount } = renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-20', end: '2026-10-10' }} />)

    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('20/10/2026')
    unmount()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: null, end: '2026-10-10' }} />)

    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('')
  })

  it('is empty for texts that are not dates', () => {
    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: 'later', end: '2026-13-40' }} />)

    expect(start()).toHaveValue('')
    expect(end()).toHaveValue('')
  })

  it('writes the dates in the order of the tag of the prop, whatever the language of the provider', () => {
    renderWithProviders(<DateRangePicker label="Período" locale="en-CA" defaultValue={october} />)

    expect(start()).toHaveValue('2026-10-10')
    expect(end()).toHaveValue('2026-10-20')
    expect(screen.getByRole('textbox', { name: 'Data inicial' })).toBe(start())
  })

  it('has no axe violations closed, open, with an error and stacked', async () => {
    const { unmount } = renderWithProviders(<DateRangePicker label="Período" defaultValue={october} labelPlacement="floating" />)

    expect(await wholePage()).toHaveNoViolations()
    await openCalendar(userEvent.setup())
    expect(await wholePage()).toHaveNoViolations()
    unmount()

    renderWithProviders(<DateRangePicker label="Período" error="Escolha um período" required labelPlacement="stacked" helperText="Ajuda" />)

    expect(await wholePage()).toHaveNoViolations()
  })

  it('has no axe violations in every variant and placement', async () => {
    for (const variant of ['outlined', 'filled', 'underlined', 'borderless'] as const) {
      for (const labelPlacement of ['floating', 'stacked', 'start'] as const) {
        const { unmount } = renderWithProviders(<DateRangePicker label="Período" variant={variant} labelPlacement={labelPlacement} defaultValue={october} />)

        expect(await wholePage(), `${variant} ${labelPlacement}`).toHaveNoViolations()
        unmount()
      }
    }
  })
})

describe('DateRangePicker label, required and error', () => {
  it('draws one required mark after the label, hidden from assistive technologies, and requires both fields', () => {
    renderWithProviders(<DateRangePicker label="Período" required labelPlacement="stacked" />)

    const label = screen.getByText('Período', { selector: '[data-slot="date-range-picker-label"]' })
    const marks = screen.getByRole('group').querySelectorAll('[data-slot="date-range-picker-required"]')

    expect(marks).toHaveLength(1)
    expect(marks[0]).toHaveAttribute('aria-hidden', 'true')
    expect(label.lastElementChild).toBe(marks[0])
    expect(start()).toBeRequired()
    expect(end()).toBeRequired()
    expect(screen.getByRole('group')).toHaveAccessibleName('Período')
  })

  it('draws the mark in the legend of the outline too when the label floats', () => {
    renderWithProviders(<DateRangePicker label="Período" required labelPlacement="floating" />)

    const legend = screen.getByRole('group').querySelector('legend span') as HTMLElement

    expect(legend).toHaveTextContent('Período')
    expect(legend.querySelectorAll('span')).toHaveLength(1)
  })

  it('draws no mark and no requirement by default, and the native requirement without a label', () => {
    const { unmount } = renderWithProviders(<DateRangePicker label="Período" />)

    expect(screen.getByRole('group').querySelectorAll('[data-slot="date-range-picker-required"]')).toHaveLength(0)
    expect(start()).not.toBeRequired()
    unmount()

    renderWithProviders(<DateRangePicker ariaLabel="Período" required />)

    expect(screen.getByRole('group').querySelectorAll('[data-slot="date-range-picker-required"]')).toHaveLength(0)
    expect(start()).toBeRequired()
    expect(end()).toBeRequired()
  })

  it('blocks the submit of a form that has a required range with a field that is empty', () => {
    renderWithProviders(
      <form>
        <DateRangePicker label="Período" required defaultValue={{ start: '2026-10-10', end: null }} />
      </form>
    )

    expect((document.querySelector('form') as HTMLFormElement).checkValidity()).toBe(false)
  })

  it('ties the helper text to both fields, and the error, which replaces it, as an alert, marking both as invalid', () => {
    const { rerender } = renderWithProviders(<DateRangePicker label="Período" helperText="Escolha as datas" />)

    expect(start()).toHaveAccessibleDescription('Escolha as datas')
    expect(end()).toHaveAccessibleDescription('Escolha as datas')
    expect(start()).not.toHaveAttribute('aria-invalid')

    rerender(
      <UIProvider locale={ptBR}>
        <DateRangePicker label="Período" helperText="Escolha as datas" error="Período inválido" />
      </UIProvider>
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Período inválido')
    expect(start()).toHaveAttribute('aria-invalid', 'true')
    expect(end()).toHaveAttribute('aria-invalid', 'true')
    expect(start()).toHaveAccessibleDescription('Período inválido')
    expect(screen.queryByText('Escolha as datas')).not.toBeInTheDocument()
    expect(screen.getByRole('group')).toHaveAttribute('data-invalid')
  })

  it('says that the group is disabled only when it is disabled, and not for read-only, required or an error', () => {
    const states = [
      { props: { disabled: true }, disabled: true },
      { props: { readOnly: true }, disabled: false },
      { props: { required: true }, disabled: false },
      { props: { error: 'Errado' }, disabled: false },
      { props: {}, disabled: false }
    ]

    for (const { props, disabled } of states) {
      const { unmount } = renderWithProviders(<DateRangePicker label="Período" {...props} />)

      if (disabled) expect(screen.getByRole('group')).toHaveAttribute('aria-disabled', 'true')
      else expect(screen.getByRole('group')).not.toHaveAttribute('aria-disabled')

      unmount()
    }
  })

  it('draws the label in the placement that was asked for', () => {
    const { unmount } = renderWithProviders(<DateRangePicker label="Período" labelPlacement="floating" />)

    const root = () => screen.getByRole('group')

    expect(root()).not.toHaveAttribute('data-label-placement')
    expect(root().querySelector('[data-slot="date-range-picker-control"]')).toHaveAttribute('data-has-label')
    expect(root().querySelector('[data-slot="date-range-picker-control"] [data-slot="date-range-picker-label"]')).not.toBeNull()
    unmount()

    const stacked = renderWithProviders(<DateRangePicker label="Período" labelPlacement="stacked" />)

    expect(root()).toHaveAttribute('data-label-placement', 'stacked')
    expect(root().firstElementChild).toHaveAttribute('data-slot', 'date-range-picker-label')
    expect(root().querySelector('[data-slot="date-range-picker-control"]')).not.toHaveAttribute('data-has-label')
    stacked.unmount()

    renderWithProviders(<DateRangePicker label="Período" labelPlacement="start" />)

    expect(root()).toHaveAttribute('data-label-placement', 'start')
  })

  it('draws a floating label above the field when the variant is not outlined, as the other fields do', () => {
    renderWithProviders(<DateRangePicker label="Período" labelPlacement="floating" variant="filled" />)

    const root = screen.getByRole('group')

    expect(root).toHaveAttribute('data-label-placement', 'stacked')
    expect(root).toHaveAttribute('data-variant', 'filled')
  })

  it('marks the control as filled when either field has text', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" labelPlacement="floating" />)

    const control = () => screen.getByRole('group').querySelector('[data-slot="date-range-picker-control"]')

    expect(control()).not.toHaveAttribute('data-filled')

    await user.type(end(), '1')

    expect(control()).toHaveAttribute('data-filled')
  })
})

describe('DateRangePicker in a form', () => {
  it('sends both dates in hidden inputs with the names, as the ISO text, and nothing without a name', () => {
    const { unmount } = renderWithProviders(<DateRangePicker label="Período" startName="from" endName="to" defaultValue={october} />)

    expect(hiddenValues('from')).toEqual(['2026-10-10'])
    expect(hiddenValues('to')).toEqual(['2026-10-20'])
    expect(start()).not.toHaveAttribute('name')
    expect(end()).not.toHaveAttribute('name')
    unmount()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} />)

    expect(document.querySelector('input[type="hidden"]')).toBeNull()
  })

  it('sends an empty text for a missing date, a lone start and an empty range', () => {
    renderWithProviders(<DateRangePicker label="Período" startName="from" endName="to" defaultValue={{ start: '2026-10-10', end: null }} />)

    expect(hiddenValues('from')).toEqual(['2026-10-10'])
    expect(hiddenValues('to')).toEqual([''])
  })

  it('takes the form attribute, and leaves a disabled range out of the form', () => {
    renderWithProviders(<DateRangePicker label="Período" startName="from" endName="to" form="trip" defaultValue={october} disabled />)

    for (const input of document.querySelectorAll('input[type="hidden"]')) {
      expect(input).toHaveAttribute('form', 'trip')
      expect(input).toBeDisabled()
    }
  })

  it('sends the dates the form collects, and the new range after the user chooses one', async () => {
    const user = userEvent.setup()
    let data = new FormData()

    renderWithProviders(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          data = new FormData(event.currentTarget)
        }}
      >
        <DateRangePicker label="Período" startName="from" endName="to" defaultValue={october} />
        <button type="submit">Enviar</button>
      </form>
    )

    await openCalendar(user)
    await user.click(dayOf('2026-10-12'))
    await user.click(dayOf('2026-10-14'))
    await closed()
    await user.click(screen.getByRole('button', { name: 'Enviar' }))

    expect(data.get('from')).toBe('2026-10-12')
    expect(data.get('to')).toBe('2026-10-14')
  })

  it('goes back to the default range when the form is reset, and writes the texts again', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(
      <form>
        <DateRangePicker label="Período" startName="from" endName="to" defaultValue={october} onValueChange={onValueChange} />
        <button type="reset">Limpar</button>
      </form>
    )

    await user.clear(start())
    await user.type(start(), '01/11/2026')
    await user.tab()

    expect(start()).toHaveValue('01/11/2026')
    expect(end()).toHaveValue('')
    expect(hiddenValues('from')).toEqual(['2026-11-01'])

    await user.click(screen.getByRole('button', { name: 'Limpar' }))

    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('20/10/2026')
    expect(hiddenValues('from')).toEqual(['2026-10-10'])
    expect(hiddenValues('to')).toEqual(['2026-10-20'])
    expect(onValueChange).toHaveBeenLastCalledWith(october)
  })

  it('empties the texts when a form is reset and the range had no default, and drops what was typed and not committed', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <form>
        <DateRangePicker label="Período" startName="from" endName="to" />
        <button type="reset">Limpar</button>
      </form>
    )

    await user.type(end(), 'abc')
    expect(end()).toHaveValue('abc')

    await user.click(screen.getByRole('button', { name: 'Limpar' }))

    expect(end()).toHaveValue('')
  })

  it('asks a controlled range to go back to the default when the form is reset, and shows what the app holds', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(
      <form>
        <DateRangePicker label="Período" value={october} onValueChange={onValueChange} />
        <button type="reset">Limpar</button>
      </form>
    )

    await user.click(screen.getByRole('button', { name: 'Limpar' }))

    expect(onValueChange).toHaveBeenCalledWith(empty)
    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('20/10/2026')
  })

  it('listens to the form of the form attribute, and stops listening when it unmounts', async () => {
    const user = userEvent.setup()
    const remove = vi.spyOn(HTMLFormElement.prototype, 'removeEventListener')

    const view = renderWithProviders(
      <>
        <DateRangePicker label="Período" form="outside" defaultValue={october} />
        <form id="outside">
          <button type="reset">Limpar</button>
        </form>
      </>
    )

    await user.clear(end())
    await user.type(end(), '25/10/2026')
    await user.tab()
    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('25/10/2026')

    await user.click(screen.getByRole('button', { name: 'Limpar' }))
    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('20/10/2026')

    view.unmount()
    expect(remove.mock.calls.some(([type]) => type === 'reset')).toBe(true)
  })
})

describe('DateRangePicker typing', () => {
  it('starts a range with the first date typed, and reports it with no end', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} />)

    await user.type(start(), '15/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-15', end: null })
    expect(start()).toHaveValue('15/10/2026')
  })

  it('closes the range with a date typed in the other field that is the same day or later', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} onValueChange={onValueChange} />)

    await user.type(end(), '15/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-15', end: '2026-10-15' })
    expect(screen.getByRole('status')).toHaveTextContent('Período selecionado')
  })

  it('makes a typed date that is earlier than the start the new start, with no end', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} onValueChange={onValueChange} />)

    await user.type(end(), '10/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-10', end: null })
    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('')
  })

  it('changes only the start when it is typed in the first field, and keeps the end while the new start is not after it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(start())
    await user.type(start(), '12/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-12', end: '2026-10-20' })
    expect(start()).toHaveValue('12/10/2026')
    expect(end()).toHaveValue('20/10/2026')

    await user.clear(start())
    await user.type(start(), '20/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-20', end: '2026-10-20' })
  })

  it('starts the range again from the first field when the date typed there is after the end', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(start())
    await user.type(start(), '25/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-25', end: null })
    expect(start()).toHaveValue('25/10/2026')
    expect(end()).toHaveValue('')
  })

  it('changes only the end when it is typed in the second field, and keeps the start', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(end())
    await user.type(end(), '25/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-10', end: '2026-10-25' })
    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('25/10/2026')
  })

  it('starts the range again from the second field when the date typed there is before the start, and makes a lone end the start', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    const { unmount } = renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(end())
    await user.type(end(), '05/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-05', end: null })
    expect(start()).toHaveValue('05/10/2026')
    expect(end()).toHaveValue('')
    unmount()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} />)

    await user.type(end(), '15/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-15', end: null })
    expect(start()).toHaveValue('15/10/2026')
    expect(end()).toHaveValue('')
  })

  it('clears only the end when the second field is emptied, and the whole range when the first one is', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(end())
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-10', end: null })

    await user.clear(start())
    await user.tab()

    expect(onValueChange).toHaveBeenLastCalledWith(empty)
    expect(start()).toHaveValue('')
    expect(end()).toHaveValue('')
  })

  it('treats a text of only spaces as an empty one', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(end())
    await user.type(end(), '   ')
    await user.tab()

    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-10', end: null })
  })

  it('puts the typed text back for a text that is not a date, and does not report it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(end())
    await user.type(end(), 'tomorrow')
    await user.tab()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(end()).toHaveValue('20/10/2026')
  })

  it('refuses a typed date that is out of min and max, or that the app disabled, and puts the old text back', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} min="2026-10-05" max="2026-10-25" isDateDisabled={(date) => date === '2026-10-22'} onValueChange={onValueChange} />)

    for (const text of ['01/10/2026', '30/10/2026', '22/10/2026']) {
      await user.clear(end())
      await user.type(end(), text)
      await user.tab()

      expect(end()).toHaveValue('20/10/2026')
    }

    expect(onValueChange).not.toHaveBeenCalled()

    await user.clear(end())
    await user.type(end(), '24/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-10', end: '2026-10-24' })
  })

  it('does not report the date that the field already has, and writes it again the way the language does', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)

    await user.clear(start())
    await user.type(start(), '10102026')
    await user.tab()

    expect(onValueChange).not.toHaveBeenCalled()
    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('20/10/2026')
  })

  it('reports nothing when a field is left without being touched', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: 'later', end: null }} onValueChange={onValueChange} />)

    await user.click(start())
    await user.tab()
    await user.tab()

    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('commits with Enter, keeps the focus in the field and closes the calendar', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} />)

    await openCalendar(user)
    await user.type(start(), '15/10/2026{Enter}')
    await closed()

    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-15', end: null })
    expect(start()).toHaveFocus()
  })

  it('does not commit with Enter while an input method is composing', () => {
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} />)

    fireEvent.change(start(), { target: { value: '15/10/2026' } })
    fireEvent.keyDown(start(), { key: 'Enter', isComposing: true })

    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('keeps what the user is typing while the app re-renders with the same range', async () => {
    const user = userEvent.setup()

    const ui = () => (
      <UIProvider locale={ptBR}>
        <DateRangePicker label="Período" value={{ ...october }} onValueChange={() => undefined} />
      </UIProvider>
    )
    const view = render(ui())

    await user.clear(end())
    await user.type(end(), '2')
    view.rerender(ui())

    expect(end()).toHaveValue('2')
  })

  it('writes the dates again when the language of the provider changes', () => {
    const view = render(
      <UIProvider locale={ptBR}>
        <DateRangePicker label="Período" defaultValue={october} />
      </UIProvider>
    )

    expect(start()).toHaveValue('10/10/2026')

    view.rerender(
      <UIProvider locale={en}>
        <DateRangePicker label="Período" defaultValue={october} />
      </UIProvider>
    )

    expect(screen.getByRole('textbox', { name: 'Start date' })).toHaveValue('10/10/2026')
    expect(screen.getByRole('textbox', { name: 'End date' })).toHaveValue('10/20/2026')
  })

  it('does not commit and does not close the calendar for a range that is disabled or read-only', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} readOnly onValueChange={onValueChange} />)

    await user.type(start(), '1')
    await user.keyboard('{Enter}')

    expect(onValueChange).not.toHaveBeenCalled()
    expect(toggle()).toBeDisabled()
  })
})

describe('DateRangePicker calendar', () => {
  it('opens a dialog with one calendar from the button, and links the two', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onOpenChange={onOpenChange} />)
    await openCalendar(user)

    expect(within(dialog()).getAllByRole('grid')).toHaveLength(1)
    expect(toggle()).toHaveAttribute('aria-expanded', 'true')
    expect(toggle()).toHaveAttribute('aria-controls', dialog().id)
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it('opens on the month of the start with the focus on it, and on today when there is no range', async () => {
    const user = userEvent.setup()
    const { unmount } = renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2027-03-09', end: '2027-03-12' }} />)

    await openCalendar(user)

    expect(within(dialog()).getByText('março de 2027')).toBeInTheDocument()
    expect(dayOf('2027-03-09')).toHaveFocus()
    unmount()

    renderWithProviders(<DateRangePicker label="Período" />)
    await openCalendar(user)

    expect(within(dialog()).getByText('outubro de 2026')).toBeInTheDocument()
    expect(dayOf('2026-10-28')).toHaveFocus()
  })

  it('marks the days of the range as selected, with the part each one plays', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} />)
    await openCalendar(user)

    expect(parts('2026-10-09', '2026-10-10', '2026-10-11', '2026-10-19', '2026-10-20', '2026-10-21')).toEqual([null, 'start', 'middle', 'middle', 'end', null])

    for (const date of ['2026-10-10', '2026-10-15', '2026-10-20']) expect(dayOf(date)).toHaveAttribute('aria-selected', 'true')

    for (const date of ['2026-10-09', '2026-10-21']) expect(dayOf(date)).toHaveAttribute('aria-selected', 'false')

    expect(dialog().querySelectorAll('[aria-selected="true"]')).toHaveLength(11)
  })

  it('marks a range of one day as single', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: '2026-10-15' }} />)
    await openCalendar(user)

    expect(parts('2026-10-14', '2026-10-15', '2026-10-16')).toEqual([null, 'single', null])
    expect(dialog().querySelectorAll('[aria-selected="true"]')).toHaveLength(1)
  })

  it('marks a start with no end as the start, and the grid as pending', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} />)
    await openCalendar(user)

    expect(parts('2026-10-14', '2026-10-15', '2026-10-16')).toEqual([null, 'start', null])
    expect(dayOf('2026-10-15')).toHaveAttribute('aria-selected', 'true')
    expect(within(dialog()).getByRole('grid')).toHaveAttribute('data-range-pending')
  })

  it('marks no day, and no pending grid, for an empty range', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" />)
    await openCalendar(user)

    expect(dialog().querySelector('[data-range]')).toBeNull()
    expect(dialog().querySelector('[aria-selected="true"]')).toBeNull()
    expect(within(dialog()).getByRole('grid')).not.toHaveAttribute('data-range-pending')
  })

  it('starts a range with the first day, keeps the calendar open and finishes it with a later day, closing and giving the focus back to the button', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} startName="from" endName="to" />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-15'))

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-15', end: null })
    expect(dialog()).toBeInTheDocument()
    expect(start()).toHaveValue('15/10/2026')
    expect(end()).toHaveValue('')
    expect(dayOf('2026-10-15')).toHaveAttribute('data-range', 'start')

    await user.click(dayOf('2026-10-20'))
    await closed()

    expect(onValueChange).toHaveBeenCalledTimes(2)
    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-15', end: '2026-10-20' })
    expect(start()).toHaveValue('15/10/2026')
    expect(end()).toHaveValue('20/10/2026')
    expect(hiddenValues('from')).toEqual(['2026-10-15'])
    expect(hiddenValues('to')).toEqual(['2026-10-20'])
    expect(toggle()).toHaveFocus()
  })

  it('finishes a range of one day with the same day twice', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-15'))
    await user.click(dayOf('2026-10-15'))
    await closed()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-15', end: '2026-10-15' })
    expect(start()).toHaveValue('15/10/2026')
    expect(end()).toHaveValue('15/10/2026')
  })

  it('makes an earlier day the new start, and keeps the calendar open', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} onValueChange={onValueChange} />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-10'))

    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-10', end: null })
    expect(dialog()).toBeInTheDocument()
    expect(parts('2026-10-10', '2026-10-15')).toEqual(['start', null])
  })

  it('starts a new range with the next day when both ends were already chosen, and keeps the calendar open', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} onValueChange={onValueChange} />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-25'))

    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-25', end: null })
    expect(dialog()).toBeInTheDocument()
    expect(parts('2026-10-10', '2026-10-15', '2026-10-20', '2026-10-25')).toEqual([null, null, null, 'start'])
    expect(start()).toHaveValue('25/10/2026')
    expect(end()).toHaveValue('')
  })

  it('chooses with the keyboard: arrows, Enter to start, Space to finish', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} />)
    await openCalendar(user)
    await user.keyboard('{Enter}')

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-28', end: null })

    await user.keyboard('{ArrowDown}{ArrowRight}')
    await user.keyboard(' ')
    await closed()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-28', end: '2026-11-05' })
  })

  it('shows a preview of the range while the pointer is over a later day, and takes it away when it leaves', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} />)
    await openCalendar(user)

    expect(previews('2026-10-15', '2026-10-18')).toEqual([null, null])

    await user.hover(dayOf('2026-10-18'))

    expect(previews('2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18', '2026-10-19')).toEqual([null, 'start', 'middle', 'middle', 'end', null])
    expect(parts('2026-10-16', '2026-10-18')).toEqual([null, null])
    expect(dayOf('2026-10-16')).toHaveAttribute('aria-selected', 'false')

    await user.hover(dayOf('2026-10-20'))

    expect(previews('2026-10-18', '2026-10-20')).toEqual(['middle', 'end'])

    await user.unhover(dayOf('2026-10-20'))

    expect(previews('2026-10-15', '2026-10-18', '2026-10-20')).toEqual([null, null, null])
  })

  it('shows no preview for the start itself, for an earlier day, for a disabled day, for a complete range or for an empty one', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} isDateDisabled={(date) => date === '2026-10-20'} />)
    await openCalendar(user)

    for (const date of ['2026-10-15', '2026-10-12', '2026-10-20']) {
      await user.hover(dayOf(date))

      expect(dialog().querySelector('[data-range-preview]'), date).toBeNull()
    }
  })

  it('shows no preview when the range is complete or empty', async () => {
    const user = userEvent.setup()
    const { unmount } = renderWithProviders(<DateRangePicker label="Período" defaultValue={october} />)

    await openCalendar(user)
    await user.hover(dayOf('2026-10-25'))

    expect(dialog().querySelector('[data-range-preview]')).toBeNull()
    unmount()

    renderWithProviders(<DateRangePicker label="Período" />)
    await openCalendar(user)
    await user.hover(dayOf('2026-10-25'))

    expect(dialog().querySelector('[data-range-preview]')).toBeNull()
  })

  it('shows the preview for the day that has the focus while the keys move it, and not for a touch', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={{ start: '2026-10-15', end: null }} />)
    await openCalendar(user)

    expect(dialog().querySelector('[data-range-preview]')).toBeNull()

    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')

    expect(previews('2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18')).toEqual(['start', 'middle', 'middle', 'end'])

    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}')

    expect(dialog().querySelector('[data-range-preview]')).toBeNull()

    fireEvent.pointerOver(dayOf('2026-10-20'), { pointerType: 'touch' })

    expect(dialog().querySelector('[data-range-preview]')).toBeNull()
  })

  it('lets a range cross days that are disabled, which stay disabled and cannot be the start or the end', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const weekend = (date: string) => [0, 6].includes(new Date(`${date}T12:00:00`).getDay())

    renderWithProviders(<DateRangePicker label="Período" isDateDisabled={weekend} onValueChange={onValueChange} />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-17'))

    expect(onValueChange).not.toHaveBeenCalled()

    await user.click(dayOf('2026-10-15'))
    await user.click(dayOf('2026-10-18'))

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(dialog()).toBeInTheDocument()

    await user.click(dayOf('2026-10-20'))
    await closed()

    expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-10-15', end: '2026-10-20' })
    expect(start()).toHaveValue('15/10/2026')
    expect(end()).toHaveValue('20/10/2026')

    await user.click(toggle())
    await screen.findByRole('dialog')

    for (const date of ['2026-10-17', '2026-10-18']) {
      expect(dayOf(date)).toHaveAttribute('aria-disabled', 'true')
      expect(dayOf(date)).toHaveAttribute('aria-selected', 'true')
      expect(dayOf(date)).toHaveAttribute('data-range', 'middle')
    }
  })

  it('passes min, max and the first day of the week to the calendar', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" min="2026-10-05" max="2026-10-25" firstDayOfWeek={1} />)
    await openCalendar(user)

    expect(dayOf('2026-10-04')).toHaveAttribute('aria-disabled', 'true')
    expect(dayOf('2026-10-26')).toHaveAttribute('aria-disabled', 'true')
    expect(dayOf('2026-10-10')).not.toHaveAttribute('aria-disabled')
    expect(within(dialog()).getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'segunda-feira')
    expect(within(dialog()).getByRole('button', { name: 'Mês anterior' })).toBeDisabled()
    expect(within(dialog()).getByRole('button', { name: 'Próximo mês' })).toBeDisabled()
  })

  it('closes with Escape and gives the focus back to the button, keeping a start that was chosen', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" onValueChange={onValueChange} />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-15'))
    await user.keyboard('{Escape}')
    await closed()

    expect(toggle()).toHaveFocus()
    expect(start()).toHaveValue('15/10/2026')
    expect(end()).toHaveValue('')
  })

  it('closes on a click outside, and stays open on a click inside', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <>
        <DateRangePicker label="Período" />
        <button type="button">Fora</button>
      </>
    )
    await openCalendar(user)
    await user.click(dialog())

    expect(dialog()).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Fora' }))
    await closed()
  })

  it('closes when a field is clicked, so the date can be typed', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" />)
    await openCalendar(user)
    await user.click(end())
    await closed()

    expect(end()).toHaveFocus()
  })

  it('opens by default without taking the focus', async () => {
    renderWithProviders(<DateRangePicker label="Período" defaultOpen />)

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(document.body).toHaveFocus()
  })

  it('works controlled and reports the requested change of the state of the calendar', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" open={false} onOpenChange={onOpenChange} />)
    await user.click(toggle())

    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes the calendar, and does not open it, for a range that is disabled or read-only', async () => {
    const user = userEvent.setup()
    const view = renderWithProviders(<DateRangePicker label="Período" disabled open onOpenChange={vi.fn()} />)

    expect(toggle()).toBeDisabled()
    expect(start()).toBeDisabled()
    expect(end()).toBeDisabled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    view.unmount()

    renderWithProviders(<DateRangePicker label="Período" readOnly defaultValue={october} />)
    await user.click(toggle())

    expect(toggle()).toBeDisabled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(start()).toHaveAttribute('readonly')
  })

  it('moves the calendar to the month of the range when the app changes it while it is open', async () => {
    const user = userEvent.setup()

    const Host = () => {
      const [value, setValue] = useState<DateRange>(empty)

      return (
        <>
          <DateRangePicker label="Período" value={value} onValueChange={setValue} />
          <button type="button" onClick={() => setValue({ start: '2027-01-10', end: '2027-01-15' })}>
            Janeiro
          </button>
        </>
      )
    }

    renderWithProviders(<Host />)
    await openCalendar(user)
    expect(within(dialog()).getByText('outubro de 2026')).toBeInTheDocument()

    act(() => screen.getByRole('button', { name: 'Janeiro' }).click())

    expect(await within(dialog()).findByText('janeiro de 2027')).toBeInTheDocument()
    expect(parts('2027-01-10', '2027-01-12', '2027-01-15')).toEqual(['start', 'middle', 'end'])
  })

  it('closes only the calendar with Escape when it is open over a modal, then the modal', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <Modal open onClose={vi.fn()} title="Filtro">
        <DateRangePicker label="Período" />
      </Modal>
    )
    await user.click(toggle())
    await screen.findByRole('dialog', { name: 'Escolher período' })
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Escolher período' })).not.toBeInTheDocument())

    expect(screen.getByRole('dialog', { name: 'Filtro' })).toBeInTheDocument()
  })

  it('mirrors the calendar in a right-to-left language', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <div dir="rtl">
        <DateRangePicker label="Período" defaultValue={october} />
      </div>,
      { locale: { ...ptBR, dir: 'rtl' } }
    )
    await openCalendar(user)

    expect(within(dialog()).getByRole('grid')).toBeInTheDocument()
    expect(parts('2026-10-10', '2026-10-20')).toEqual(['start', 'end'])
  })
})

describe('DateRangePicker announcement', () => {
  it('has a live region that exists, empty, before anything is chosen', () => {
    renderWithProviders(<DateRangePicker label="Período" />)

    const status = screen.getByRole('status')

    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveAttribute('aria-atomic', 'true')
    expect(status).toHaveTextContent('')
  })

  it('announces the whole range when the second day is chosen, and says nothing for the first', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-15'))

    expect(screen.getByRole('status')).toHaveTextContent('')

    await user.click(dayOf('2026-10-20'))
    await closed()

    expect(screen.getByRole('status')).toHaveTextContent('Período selecionado: de quinta-feira, 15 de outubro de 2026 a terça-feira, 20 de outubro de 2026.')
  })

  it('empties the announcement when a new range starts, so that the same range is announced again', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-12'))

    expect(screen.getByRole('status')).toHaveTextContent('')

    await user.click(dayOf('2026-10-14'))
    await closed()

    expect(screen.getByRole('status')).toHaveTextContent('12 de outubro de 2026 a')
  })

  it('announces in English with the texts of the language, and with the text of the user', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Period" labels={{ rangeSelected: (from, to) => `From ${from} until ${to}` }} />, { locale: en })
    await user.click(screen.getByRole('button', { name: 'Open calendar' }))
    await screen.findByRole('dialog')
    await user.click(document.querySelector('[data-date="2026-10-15"]') as HTMLElement)
    await user.click(document.querySelector('[data-date="2026-10-20"]') as HTMLElement)

    expect(screen.getByRole('status')).toHaveTextContent('From Thursday, October 15, 2026 until Tuesday, October 20, 2026')
  })
})

describe('DateRangePicker value', () => {
  it('follows the value when the app controls it, and is empty for an empty range', () => {
    const view = renderWithProviders(<DateRangePicker label="Período" value={october} onValueChange={() => undefined} />)

    expect(start()).toHaveValue('10/10/2026')

    view.rerender(
      <UIProvider locale={ptBR}>
        <DateRangePicker label="Período" value={empty} onValueChange={() => undefined} />
      </UIProvider>
    )

    expect(start()).toHaveValue('')
    expect(end()).toHaveValue('')
  })

  it('shows what the app holds when it does not accept the new range', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()

    renderWithProviders(<DateRangePicker label="Período" value={october} onValueChange={onValueChange} />)

    await user.clear(end())
    await user.type(end(), '25/10/2026')
    await user.tab()

    expect(onValueChange).toHaveBeenCalledWith({ start: '2026-10-10', end: '2026-10-25' })
    expect(start()).toHaveValue('10/10/2026')
    expect(end()).toHaveValue('20/10/2026')
  })

  it('lets the app hold the range with a controlled value, reporting each step of a choice', async () => {
    const user = userEvent.setup()

    const Host = () => {
      const [value, setValue] = useState<DateRange>(empty)

      return (
        <>
          <DateRangePicker label="Período" value={value} onValueChange={setValue} />
          <output>{`${value.start ?? 'none'} ${value.end ?? 'none'}`}</output>
        </>
      )
    }

    renderWithProviders(<Host />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-15'))

    expect(document.querySelector('output')).toHaveTextContent('2026-10-15 none')

    await user.click(dayOf('2026-10-20'))
    await closed()

    expect(document.querySelector('output')).toHaveTextContent('2026-10-15 2026-10-20')
  })

  it('works without control and keeps the range it was given as the default', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePicker label="Período" defaultValue={october} />)
    await openCalendar(user)
    await user.click(dayOf('2026-10-12'))
    await user.click(dayOf('2026-10-14'))
    await closed()

    expect(start()).toHaveValue('12/10/2026')
    expect(end()).toHaveValue('14/10/2026')
  })
})

describe('DateRangePicker on the server', () => {
  it('renders only the field on the server, with both dates written, even when open by default', () => {
    const html = renderToString(
      <UIProvider locale={ptBR}>
        <DateRangePicker label="Período" defaultOpen defaultValue={october} startName="from" endName="to" />
      </UIProvider>
    )

    expect(html).toContain('value="10/10/2026"')
    expect(html).toContain('value="20/10/2026"')
    expect(html).toContain('value="2026-10-10"')
    expect(html).toContain('value="2026-10-20"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).not.toContain('role="grid"')
    expect(html).not.toContain('role="dialog"')
  })
})
