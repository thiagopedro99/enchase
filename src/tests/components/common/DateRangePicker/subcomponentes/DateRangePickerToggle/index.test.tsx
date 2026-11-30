import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { DateRangePickerToggle } from '@components/common/DateRangePicker/subcomponentes/DateRangePickerToggle/index.tsx'
import { en } from '@locales/en.ts'

describe('DateRangePickerToggle', () => {
  it('is a button that does not submit a form, named by the label of the language, with a hidden icon', () => {
    renderWithProviders(<DateRangePickerToggle />)

    const button = screen.getByRole('button', { name: 'Abrir calendário' })

    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-slot', 'date-range-picker-toggle')
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('takes its name from the labels of the provider', () => {
    renderWithProviders(<DateRangePickerToggle />, { locale: en })

    expect(screen.getByRole('button', { name: 'Open calendar' })).toBeInTheDocument()
  })

  it('passes the props of the popover trigger to the button and keeps its own slot', async () => {
    const onClick = vi.fn()

    renderWithProviders(<DateRangePickerToggle onClick={onClick} aria-expanded="true" data-slot="other" />)

    await userEvent.setup().click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'date-range-picker-toggle')
  })

  it('can be disabled', () => {
    renderWithProviders(<DateRangePickerToggle disabled />)

    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(<DateRangePickerToggle />)

    expect(await axe(container)).toHaveNoViolations()
  })
})
