import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { axe } from '@tests/axe.ts'

import { DateRangePickerCalendar } from '@components/common/DateRangePicker/subcomponentes/DateRangePickerCalendar/index.tsx'
import { applyDate } from '@components/common/DateRangePicker/rangeRule.ts'
import { Popover } from '@components/common/Popover/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { ptBR } from '@locales/ptBR.ts'

import type { ReactElement } from 'react'
import type { DateRange } from '@utils/calendarDate.ts'

const wrap = (node: ReactElement) => <UIProvider locale={ptBR}>{node}</UIProvider>

const day = (date: string) => document.querySelector(`[data-date="${date}"]`) as HTMLElement

const partsOf = (...dates: string[]) => dates.map((date) => day(date).getAttribute('data-range'))

const previewsOf = (...dates: string[]) => dates.map((date) => day(date).getAttribute('data-range-preview'))

const none: DateRange = { start: null, end: null }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 9, 28, 12))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('DateRangePickerCalendar', () => {
  it('wraps the calendar of the date picker in a part of its own, and shows the month of the start, with today marked', () => {
    renderWithProviders(<DateRangePickerCalendar range={{ start: '2026-10-15', end: '2026-10-18' }} autoFocus={false} onSelect={() => none} />)

    expect(document.querySelector('[data-slot="date-range-picker-calendar"] [data-slot="date-picker-calendar"]')).not.toBeNull()
    expect(screen.getByText('outubro de 2026')).toBeInTheDocument()
    expect(day('2026-10-28')).toHaveAttribute('aria-current', 'date')
  })

  it('marks the start, the middle and the end, and says that the grid is not waiting for an end', () => {
    renderWithProviders(<DateRangePickerCalendar range={{ start: '2026-10-15', end: '2026-10-18' }} autoFocus={false} onSelect={() => none} />)

    expect(partsOf('2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18', '2026-10-19')).toEqual([null, 'start', 'middle', 'middle', 'end', null])
    expect(screen.getByRole('grid')).not.toHaveAttribute('data-range-pending')
  })

  it('crosses the end of a month with the middle days', () => {
    renderWithProviders(<DateRangePickerCalendar range={{ start: '2026-10-29', end: '2026-11-03' }} autoFocus={false} onSelect={() => none} />)

    expect(partsOf('2026-10-29', '2026-10-31', '2026-11-01', '2026-11-03')).toEqual(['start', 'middle', 'middle', 'end'])
  })

  it('shows only the part of a range that falls in the month', () => {
    renderWithProviders(<DateRangePickerCalendar range={{ start: '2026-09-20', end: '2026-10-08' }} autoFocus={false} onSelect={() => none} />)

    expect(screen.getByText('setembro de 2026')).toBeInTheDocument()
    expect(partsOf('2026-09-20', '2026-09-30', '2026-10-01', '2026-10-08')).toEqual(['start', 'middle', 'middle', 'end'])
  })

  it('reports the day that is chosen, and does not close the popover while the range has no end', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn((date: string) => applyDate(none, date))

    render(
      <Popover open onOpenChange={vi.fn()} content={<DateRangePickerCalendar range={none} autoFocus onSelect={onSelect} />}>
        <button type="button">Abrir</button>
      </Popover>
    )
    await screen.findByRole('dialog')
    await user.click(day('2026-10-15'))

    expect(onSelect).toHaveBeenCalledWith('2026-10-15')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes the popover and gives the focus back to its trigger when the range gets an end', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()

    const Host = () => {
      const [range, setRange] = useState<DateRange>({ start: '2026-10-15', end: null })
      const [open, setOpen] = useState(true)

      return (
        <Popover
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next)
            setOpen(next)
          }}
          content={
            <DateRangePickerCalendar
              range={range}
              autoFocus
              onSelect={(date) => {
                const next = applyDate(range, date)

                setRange(next)

                return next
              }}
            />
          }
        >
          <button type="button">Abrir</button>
        </Popover>
      )
    }

    render(<Host />)
    await screen.findByRole('dialog')
    await user.click(day('2026-10-20'))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole('button', { name: 'Abrir' })).toHaveFocus()
  })

  it('draws the preview from the start to the day under the pointer, only for a start without an end', async () => {
    const user = userEvent.setup()

    renderWithProviders(<DateRangePickerCalendar range={{ start: '2026-10-15', end: null }} autoFocus={false} onSelect={() => none} />)

    expect(screen.getByRole('grid')).toHaveAttribute('data-range-pending')

    await user.hover(day('2026-10-17'))

    expect(previewsOf('2026-10-14', '2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18')).toEqual([null, 'start', 'middle', 'end', null])

    await user.unhover(day('2026-10-17'))

    expect(document.querySelector('[data-range-preview]')).toBeNull()
  })

  it('draws the preview from the focus, and takes it away when the focus leaves the grid', async () => {
    const user = userEvent.setup()

    render(
      <>
        <DateRangePickerCalendar range={{ start: '2026-10-15', end: null }} autoFocus={false} onSelect={() => none} />
        <button type="button">Fora</button>
      </>
    )
    day('2026-10-15').focus()
    await user.keyboard('{ArrowRight}{ArrowRight}')

    expect(previewsOf('2026-10-15', '2026-10-16', '2026-10-17')).toEqual(['start', 'middle', 'end'])

    await user.click(screen.getByRole('button', { name: 'Fora' }))

    await waitFor(() => expect(document.querySelector('[data-range-preview]')).toBeNull())
  })

  it('keeps the preview when the focus moves between days of the grid, and ignores the pointer of a touch', () => {
    renderWithProviders(<DateRangePickerCalendar range={{ start: '2026-10-15', end: null }} autoFocus={false} onSelect={() => none} />)

    fireEvent.pointerOver(day('2026-10-19'), { pointerType: 'touch' })

    expect(document.querySelector('[data-range-preview]')).toBeNull()

    fireEvent.pointerOver(day('2026-10-19'), { pointerType: 'mouse' })

    expect(previewsOf('2026-10-19')).toEqual(['end'])

    fireEvent.pointerLeave(screen.getByRole('grid'))

    expect(document.querySelector('[data-range-preview]')).toBeNull()
  })

  it('moves to the month of the range when it changes', () => {
    const view = render(wrap(<DateRangePickerCalendar range={{ start: '2026-10-15', end: null }} autoFocus={false} onSelect={() => none} />))

    view.rerender(wrap(<DateRangePickerCalendar range={{ start: '2026-12-01', end: '2026-12-05' }} autoFocus={false} onSelect={() => none} />))

    expect(screen.getByText('dezembro de 2026')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(<DateRangePickerCalendar range={{ start: '2026-10-15', end: '2026-10-18' }} autoFocus={false} onSelect={() => none} />)

    expect(await axe(container, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})
