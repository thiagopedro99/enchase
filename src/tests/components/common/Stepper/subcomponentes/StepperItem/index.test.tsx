import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { StepperItem } from '@components/common/Stepper/subcomponentes/StepperItem/index.tsx'
import { stepperEn } from '@components/common/Stepper/locales.ts'
import { ptBR } from '@locales/ptBR.ts'

import type { StepperItemView } from '@components/common/Stepper/types.ts'

const stepperPtBR = { ...stepperEn, ...ptBR.experimental?.stepper }

const viewOf = (overrides: Partial<StepperItemView> = {}): StepperItemView => ({ step: { value: 'a', label: 'Conta' }, index: 0, state: 'upcoming', trigger: false, select: vi.fn(), ...overrides })

const renderItem = (view: StepperItemView, last = false) =>
  renderWithProviders(
    <ol>
      <StepperItem view={view} labels={stepperPtBR} last={last} />
    </ol>
  )

describe('StepperItem', () => {
  it('is a list item with the state, and aria-current only when it is the current step', () => {
    const { container, rerender } = renderItem(viewOf({ state: 'current' }))
    const item = container.querySelector('li') as HTMLElement

    expect(item).toHaveAttribute('data-slot', 'stepper-step')
    expect(item).toHaveAttribute('data-state', 'current')
    expect(item).toHaveAttribute('aria-current', 'step')

    rerender(
      <ol>
        <StepperItem view={viewOf({ state: 'complete' })} labels={stepperPtBR} last={false} />
      </ol>
    )

    expect(container.querySelector('li')).toHaveAttribute('data-state', 'complete')
    expect(container.querySelector('li')).not.toHaveAttribute('aria-current')
  })

  it('has no button when it is not a trigger', () => {
    renderItem(viewOf())

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('is a button with its slot when it is a trigger, and selects its step on click', async () => {
    const select = vi.fn()

    renderItem(viewOf({ state: 'complete', trigger: true, select }))

    const button = screen.getByRole('button', { name: 'Conta, concluída' })

    expect(button).toHaveAttribute('data-slot', 'stepper-trigger')

    await userEvent.setup().click(button)

    expect(select).toHaveBeenCalledTimes(1)
  })

  it('disables the button of a disabled trigger, and marks the list item', async () => {
    const select = vi.fn()
    const { container } = renderItem(viewOf({ state: 'complete', trigger: true, select, step: { value: 'a', label: 'Conta', disabled: true } }))

    expect(screen.getByRole('button')).toBeDisabled()
    expect(container.querySelector('li')).toHaveAttribute('data-disabled')

    await userEvent.setup().click(screen.getByRole('button'))

    expect(select).not.toHaveBeenCalled()
  })

  it('draws the connector unless it is the last item', () => {
    const { container, unmount } = renderItem(viewOf())

    expect(container.querySelector('[data-slot="stepper-connector"]')).toHaveAttribute('aria-hidden', 'true')

    unmount()

    const last = renderItem(viewOf(), true)

    expect(last.container.querySelector('[data-slot="stepper-connector"]')).toBeNull()
  })

  it('writes the number of the step from its index', () => {
    const { container } = renderItem(viewOf({ index: 6 }))

    expect(container.querySelector('[data-slot="stepper-marker"]')).toHaveTextContent('7')
  })

  it('has no axe violations as a trigger and as plain text', async () => {
    const trigger = renderItem(viewOf({ state: 'complete', trigger: true, step: { value: 'a', label: 'Conta', description: 'E-mail', optional: true } }))

    expect(await axe(trigger.container)).toHaveNoViolations()

    trigger.unmount()

    const plain = renderItem(viewOf({ step: { value: 'a', label: 'Conta', error: true } }))

    expect(await axe(plain.container)).toHaveNoViolations()
  })
})
