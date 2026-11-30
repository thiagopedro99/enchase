import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'
import { createRef, useState } from 'react'

import { Stepper } from '@components/common/Stepper/index.tsx'
import { en } from '@locales/en.ts'

import type { StepperStep } from '@components/common/Stepper/types.ts'

const steps: StepperStep[] = [
  { value: 'account', label: 'Conta', description: 'E-mail e senha' },
  { value: 'profile', label: 'Perfil' },
  { value: 'billing', label: 'Pagamento' },
  { value: 'review', label: 'Revisão' }
]

const slotOf = (container: HTMLElement, name: string) => container.querySelector(`[data-slot="${name}"]`)

const slotsOf = (container: HTMLElement, name: string) => [...container.querySelectorAll(`[data-slot="${name}"]`)]

const itemsOf = (container: HTMLElement) => slotsOf(container, 'stepper-step') as HTMLElement[]

const statesOf = (container: HTMLElement) => itemsOf(container).map((item) => item.getAttribute('data-state'))

const Controlled = ({ onValueChange }: { onValueChange: (value: string) => void }) => {
  const [value, setValue] = useState('billing')

  return (
    <Stepper
      steps={steps}
      value={value}
      onValueChange={(next) => {
        onValueChange(next)
        setValue(next)
      }}
    />
  )
}

describe('Stepper', () => {
  describe('markup', () => {
    it('is a navigation landmark with an ordered list and one list item per step', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="profile" />)
      const nav = screen.getByRole('navigation')
      const list = within(nav).getByRole('list')

      expect(nav.tagName).toBe('NAV')
      expect(list.tagName).toBe('OL')
      expect(within(list).getAllByRole('listitem')).toHaveLength(4)
      expect(nav).toHaveAttribute('data-slot', 'stepper')
      expect(list).toHaveAttribute('data-slot', 'stepper-list')
      expect(itemsOf(container).every((item) => item.tagName === 'LI')).toBe(true)
    })

    it('names the navigation with a default text of the language of the provider', () => {
      const { unmount } = renderWithProviders(<Stepper steps={steps} />)

      expect(screen.getByRole('navigation', { name: 'Etapas' })).toBeInTheDocument()

      unmount()
      renderWithProviders(<Stepper steps={steps} />, { locale: en })

      expect(screen.getByRole('navigation', { name: 'Steps' })).toBeInTheDocument()
    })

    it('takes the name of the navigation from ariaLabel, and aria-label wins over both', () => {
      const { unmount } = renderWithProviders(<Stepper steps={steps} ariaLabel="Cadastro" />)

      expect(screen.getByRole('navigation', { name: 'Cadastro' })).toBeInTheDocument()

      unmount()
      renderWithProviders(<Stepper steps={steps} ariaLabel="Cadastro" aria-label="Checkout" />)

      expect(screen.getByRole('navigation', { name: 'Checkout' })).toBeInTheDocument()
    })

    it('draws nothing without steps', () => {
      const { container } = renderWithProviders(<Stepper steps={[]} />)

      expect(container.querySelector('nav')).toBeNull()
    })

    it('draws one decorative connector between each pair of steps, and none after the last', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} />)
      const connectors = slotsOf(container, 'stepper-connector')

      expect(connectors).toHaveLength(3)
      expect(connectors.every((connector) => connector.getAttribute('aria-hidden') === 'true')).toBe(true)
      expect(itemsOf(container)[3].querySelector('[data-slot="stepper-connector"]')).toBeNull()
    })

    it('shows the number of the step in a hidden marker, and the label and the description as text', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="account" />)
      const markers = slotsOf(container, 'stepper-marker')

      expect(markers.map((marker) => marker.textContent)).toEqual(['1', '2', '3', '4'])
      expect(markers.every((marker) => marker.getAttribute('aria-hidden') === 'true')).toBe(true)
      expect(slotsOf(container, 'stepper-label').map((label) => label.textContent)).toEqual(['Conta, atual', 'Perfil, a fazer', 'Pagamento, a fazer', 'Revisão, a fazer'])
      expect(slotOf(container, 'stepper-description')).toHaveTextContent('E-mail e senha')
    })

    it('draws a check in the marker of a complete step and an alert in the one with an error, with no number', () => {
      const { container } = renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'billing' ? { ...step, error: true } : step))} defaultValue="review" />)
      const markers = slotsOf(container, 'stepper-marker')

      expect(markers[0].querySelector('svg')).toHaveAttribute('data-icon', 'check')
      expect(markers[1].querySelector('svg')).toHaveAttribute('data-icon', 'check')
      expect(markers[2].querySelector('svg')).toHaveAttribute('data-icon', 'alert-triangle')
      expect(markers[3].querySelector('svg')).toBeNull()
      expect(markers[0]).toHaveTextContent('')
      expect(markers[2]).toHaveTextContent('')
      expect(markers[3]).toHaveTextContent('4')
    })

    it('accepts nodes as label and description, and draws no description element without one', () => {
      const { container } = renderWithProviders(
        <Stepper
          steps={[
            { value: 'a', label: <em>Primeira</em>, description: <a href="/ajuda">Ver ajuda</a> },
            { value: 'b', label: 'Segunda', description: '' },
            { value: 'c', label: 'Terceira', description: 0 }
          ]}
          defaultValue="a"
        />
      )

      expect(screen.getByText('Primeira').tagName).toBe('EM')
      expect(screen.getByRole('link', { name: 'Ver ajuda' })).toBeInTheDocument()
      expect(slotsOf(container, 'stepper-description')).toHaveLength(2)
      expect(slotsOf(container, 'stepper-description')[1]).toHaveTextContent('0')
    })

    it('writes the size, the orientation and the number of steps on the root', () => {
      renderWithProviders(<Stepper steps={steps} />)

      const nav = screen.getByRole('navigation')

      expect(nav).toHaveAttribute('data-orientation', 'horizontal')
      expect(nav).toHaveAttribute('data-size', 'md')
      expect(nav.style.getPropertyValue('--stepper-count')).toBe('4')
    })

    it('takes orientation and size', () => {
      renderWithProviders(<Stepper steps={steps} orientation="vertical" size="sm" />)

      const nav = screen.getByRole('navigation')

      expect(nav).toHaveAttribute('data-orientation', 'vertical')
      expect(nav).toHaveAttribute('data-size', 'sm')
    })

    it('merges className and style with its own, and passes the other attributes and the ref to the root', () => {
      const ref = createRef<HTMLElement>()

      renderWithProviders(<Stepper ref={ref} steps={steps} className="mine" style={{ color: 'red' }} id="checkout" data-extra="1" />)

      const nav = screen.getByRole('navigation')

      expect(ref.current).toBe(nav)
      expect(nav).toHaveClass('mine')
      expect(nav.style.color).toBe('red')
      expect(nav.style.getPropertyValue('--stepper-count')).toBe('4')
      expect(nav).toHaveAttribute('id', 'checkout')
      expect(nav).toHaveAttribute('data-extra', '1')
      expect(nav).toHaveAttribute('data-slot', 'stepper')
    })

    it('renders the same with an explicit undefined as with the prop left out', () => {
      const omitted = renderWithProviders(<Stepper steps={steps} />).container.innerHTML

      document.body.innerHTML = ''

      const explicit = renderWithProviders(
        <Stepper steps={steps} value={undefined} defaultValue={undefined} onValueChange={undefined} linear={undefined} orientation={undefined} size={undefined} ariaLabel={undefined} labels={undefined} />
      ).container.innerHTML

      expect(explicit.replace(/:r[0-9a-z]+:/g, ':id:')).toBe(omitted.replace(/:r[0-9a-z]+:/g, ':id:'))
    })
  })

  describe('states by position', () => {
    it('marks the steps before the current one as complete, the current one and the ones after it as to do', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="billing" />)

      expect(statesOf(container)).toEqual(['complete', 'complete', 'current', 'upcoming'])
    })

    it('starts at the first step when there is no value and no defaultValue', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} />)

      expect(statesOf(container)).toEqual(['current', 'upcoming', 'upcoming', 'upcoming'])
    })

    it('has everything to do when the value is not one of the steps, with no current step and no summary', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} value="nowhere" />)

      expect(statesOf(container)).toEqual(['upcoming', 'upcoming', 'upcoming', 'upcoming'])
      expect(container.querySelector('[aria-current]')).toBeNull()
      expect(slotOf(container, 'stepper-summary')).toBeNull()
    })

    it('puts aria-current="step" on the list item of the current step only', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="profile" />)
      const items = itemsOf(container)

      expect(items.map((item) => item.getAttribute('aria-current'))).toEqual([null, 'step', null, null])
      expect(container.querySelectorAll('[aria-current]')).toHaveLength(1)
    })

    it('says the state of every step in hidden text, in the language of the provider', () => {
      renderWithProviders(<Stepper steps={steps} defaultValue="profile" />)

      const [first, second, third] = screen.getAllByRole('listitem')

      expect(first).toHaveTextContent('Conta, concluída')
      expect(second).toHaveTextContent('Perfil, atual')
      expect(third).toHaveTextContent('Pagamento, a fazer')
    })

    it('says it in English with the English locale', () => {
      renderWithProviders(<Stepper steps={steps} defaultValue="profile" />, { locale: en })

      const [first, second, third] = screen.getAllByRole('listitem')

      expect(first).toHaveTextContent('Conta, complete')
      expect(second).toHaveTextContent('Perfil, current')
      expect(third).toHaveTextContent('Pagamento, to do')
    })

    it('keeps the state in a visually hidden element at the end of the label', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="profile" />)
      const hidden = [...container.querySelectorAll('[data-slot="visually-hidden"]')]

      expect(hidden.map((node) => node.textContent)).toEqual([', concluída', ', atual', ', a fazer', ', a fazer'])
      expect(hidden.every((node) => node.parentElement?.getAttribute('data-slot') === 'stepper-label')).toBe(true)
      expect(slotsOf(container, 'stepper-label')[0]).toHaveTextContent(/^Conta, concluída$/)
    })

    it('marks an error in any position, with the text and the attribute, keeping the position state', () => {
      const withErrors = steps.map((step) => (['account', 'profile', 'review'].includes(step.value) ? { ...step, error: true } : step))
      const { container } = renderWithProviders(<Stepper steps={withErrors} defaultValue="profile" />)
      const items = itemsOf(container)

      expect(items.map((item) => item.hasAttribute('data-error'))).toEqual([true, true, false, true])
      expect(statesOf(container)).toEqual(['complete', 'current', 'upcoming', 'upcoming'])
      expect(items[0]).toHaveTextContent('Conta, concluída, com erro')
      expect(items[1]).toHaveTextContent('Perfil, atual, com erro')
      expect(items[1]).toHaveAttribute('aria-current', 'step')
      expect(items[3]).toHaveTextContent('Revisão, a fazer, com erro')
      expect(items[2]).not.toHaveTextContent('com erro')
    })

    it('shows an optional step with visible text and a slot of its own', () => {
      const { container } = renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'profile' ? { ...step, optional: true } : step))} defaultValue="account" />)
      const optional = slotsOf(container, 'stepper-optional')

      expect(optional).toHaveLength(1)
      expect(optional[0]).toHaveTextContent('(opcional)')
      expect(itemsOf(container)[1]).toHaveTextContent('Perfil (opcional), a fazer')
      expect(itemsOf(container)[0]).not.toHaveTextContent('opcional')
    })

    it('says "optional" in English', () => {
      renderWithProviders(<Stepper steps={[{ value: 'a', label: 'Extra', optional: true }]} />, { locale: en })

      expect(screen.getByText('(optional)')).toBeInTheDocument()
    })

    it('marks a disabled step with an attribute', () => {
      const { container } = renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'billing' ? { ...step, disabled: true } : step))} defaultValue="profile" />)

      expect(itemsOf(container).map((item) => item.hasAttribute('data-disabled'))).toEqual([false, false, true, false])
    })
  })

  describe('summary', () => {
    it('says which step is the current one out of how many', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="billing" />)

      expect(slotOf(container, 'stepper-summary')).toHaveTextContent('Etapa 3 de 4')
    })

    it('says it in English', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="profile" />, { locale: en })

      expect(slotOf(container, 'stepper-summary')).toHaveTextContent('Step 2 of 4')
    })

    it('follows the value', () => {
      const { container, rerender } = render(<Stepper steps={steps} value="account" />)

      expect(slotOf(container, 'stepper-summary')).toHaveTextContent('Step 1 of 4')

      rerender(<Stepper steps={steps} value="review" />)

      expect(slotOf(container, 'stepper-summary')).toHaveTextContent('Step 4 of 4')
    })
  })

  describe('labels', () => {
    it('replaces the texts one by one and keeps the others from the language', () => {
      const { container } = renderWithProviders(
        <Stepper
          steps={steps.map((step) => (step.value === 'billing' ? { ...step, error: true, optional: true } : step))}
          defaultValue="billing"
          labels={{ steps: 'Passos', complete: 'feita', error: 'falhou', optional: 'se quiser', stepOf: (position, total) => `Passo ${position}/${total}` }}
        />
      )

      expect(screen.getByRole('navigation', { name: 'Passos' })).toBeInTheDocument()
      expect(itemsOf(container)[0]).toHaveTextContent('Conta, feita')
      expect(itemsOf(container)[2]).toHaveTextContent('Pagamento (se quiser), atual, falhou')
      expect(itemsOf(container)[3]).toHaveTextContent('Revisão, a fazer')
      expect(slotOf(container, 'stepper-summary')).toHaveTextContent('Passo 3/4')
    })

    it('lets ariaLabel win over the label of the navigation', () => {
      renderWithProviders(<Stepper steps={steps} ariaLabel="Meu fluxo" labels={{ steps: 'Passos' }} />)

      expect(screen.getByRole('navigation', { name: 'Meu fluxo' })).toBeInTheDocument()
    })
  })

  describe('read only', () => {
    it.each([
      ['with defaultValue', <Stepper key="a" steps={steps} defaultValue="billing" />],
      ['with value and no handler', <Stepper key="b" steps={steps} value="billing" />],
      ['non linear but with no handler', <Stepper key="c" steps={steps} value="billing" linear={false} />],
      ['with nothing', <Stepper key="d" steps={steps} />]
    ])('has no button when it is %s', (_, element) => {
      renderWithProviders(element)

      expect(screen.queryByRole('button')).not.toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(4)
    })

    it('has no trigger slot and takes no Tab stop', async () => {
      const user = userEvent.setup()
      const { container } = renderWithProviders(
        <>
          <button type="button">Before</button>
          <Stepper steps={steps} defaultValue="billing" />
          <button type="button">After</button>
        </>
      )

      expect(slotOf(container, 'stepper-trigger')).toBeNull()

      await user.tab()
      await user.tab()

      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    })

    it('keeps the data-state, the hidden text and the summary', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="billing" />)

      expect(statesOf(container)).toEqual(['complete', 'complete', 'current', 'upcoming'])
      expect(itemsOf(container)[0]).toHaveTextContent('concluída')
      expect(slotOf(container, 'stepper-summary')).toBeInTheDocument()
    })
  })

  describe('navigation', () => {
    it('turns the complete steps into buttons, and neither the current one nor the ones to do', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="billing" onValueChange={vi.fn()} />)
      const items = itemsOf(container)

      expect(screen.getAllByRole('button')).toHaveLength(2)
      expect(within(items[0]).getByRole('button')).toBeInTheDocument()
      expect(within(items[1]).getByRole('button')).toBeInTheDocument()
      expect(within(items[2]).queryByRole('button')).not.toBeInTheDocument()
      expect(within(items[3]).queryByRole('button')).not.toBeInTheDocument()
    })

    it('names the button with the label, the state and the description', () => {
      renderWithProviders(<Stepper steps={steps} defaultValue="billing" onValueChange={vi.fn()} />)

      expect(screen.getByRole('button', { name: 'Conta, concluída E-mail e senha' })).toHaveAttribute('data-slot', 'stepper-trigger')
      expect(screen.getByRole('button', { name: 'Perfil, concluída' })).toBeInTheDocument()
    })

    it('makes the button a plain button that does not submit a form', () => {
      renderWithProviders(<Stepper steps={steps} defaultValue="billing" onValueChange={vi.fn()} />)

      for (const button of screen.getAllByRole('button')) expect(button).toHaveAttribute('type', 'button')
    })

    it('never makes the current step a button, even with linear false', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="profile" linear={false} onValueChange={vi.fn()} />)

      expect(within(itemsOf(container)[1]).queryByRole('button')).not.toBeInTheDocument()
      expect(screen.getAllByRole('button')).toHaveLength(3)
    })

    it('goes back to a complete step with a click, once, with its value', async () => {
      const onValueChange = vi.fn()

      renderWithProviders(<Stepper steps={steps} defaultValue="billing" onValueChange={onValueChange} />)

      await userEvent.setup().click(screen.getByRole('button', { name: /^Conta/ }))

      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenCalledWith('account')
    })

    it('goes back with Enter and with Space', async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()

      renderWithProviders(<Stepper steps={steps} value="billing" onValueChange={onValueChange} />)

      await user.tab()
      await user.keyboard('{Enter}')
      await user.tab()
      await user.keyboard(' ')

      expect(onValueChange.mock.calls).toEqual([['account'], ['profile']])
    })

    it('keeps the natural Tab order, with no roving tabindex', async () => {
      const user = userEvent.setup()

      renderWithProviders(<Stepper steps={steps} defaultValue="billing" onValueChange={vi.fn()} />)

      const buttons = screen.getAllByRole('button')

      expect(buttons.every((button) => !button.hasAttribute('tabindex'))).toBe(true)

      await user.tab()

      expect(buttons[0]).toHaveFocus()

      await user.tab()

      expect(buttons[1]).toHaveFocus()

      await user.tab({ shift: true })

      expect(buttons[0]).toHaveFocus()
    })

    it('does not use the arrow keys, because it is not a tab list', async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()

      renderWithProviders(<Stepper steps={steps} defaultValue="billing" onValueChange={onValueChange} />)

      await user.tab()
      await user.keyboard('{ArrowRight}{ArrowDown}{End}')

      expect(screen.getAllByRole('button')[0]).toHaveFocus()
      expect(onValueChange).not.toHaveBeenCalled()
      expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    })

    it('does not let a click on the steps to do through when it is linear', async () => {
      const onValueChange = vi.fn()
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="profile" onValueChange={onValueChange} />)

      await userEvent.setup().click(itemsOf(container)[3])

      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('turns the steps to do into buttons when it is not linear, and goes forward', async () => {
      const onValueChange = vi.fn()

      renderWithProviders(<Stepper steps={steps} defaultValue="profile" linear={false} onValueChange={onValueChange} />)

      expect(screen.getAllByRole('button')).toHaveLength(3)
      expect(screen.getByRole('button', { name: 'Pagamento, a fazer' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Revisão, a fazer' })).toBeInTheDocument()

      await userEvent.setup().click(screen.getByRole('button', { name: /^Revisão/ }))

      expect(onValueChange).toHaveBeenCalledWith('review')
    })

    it('takes a disabled complete step out of the navigation, as a disabled button', async () => {
      const onValueChange = vi.fn()

      renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'account' ? { ...step, disabled: true } : step))} defaultValue="billing" onValueChange={onValueChange} />)

      const disabled = screen.getByRole('button', { name: /^Conta/ })

      expect(disabled).toBeDisabled()

      await userEvent.setup().click(disabled)

      expect(onValueChange).not.toHaveBeenCalled()
      expect(screen.getByRole('button', { name: /^Perfil/ })).toBeEnabled()
    })

    it('skips the disabled step with Tab', async () => {
      const user = userEvent.setup()

      renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'account' ? { ...step, disabled: true } : step))} defaultValue="billing" onValueChange={vi.fn()} />)

      await user.tab()

      expect(screen.getByRole('button', { name: /^Perfil/ })).toHaveFocus()
    })

    it('takes a disabled step to do out of the navigation when it is not linear', () => {
      renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'review' ? { ...step, disabled: true } : step))} defaultValue="profile" linear={false} onValueChange={vi.fn()} />)

      expect(screen.getByRole('button', { name: /^Revisão/ })).toBeDisabled()
      expect(screen.getByRole('button', { name: /^Pagamento/ })).toBeEnabled()
    })

    it('exposes a disabled step that is not a button with aria-disabled', () => {
      const { container } = renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'review' ? { ...step, disabled: true } : step))} defaultValue="profile" />)

      expect(itemsOf(container)[3].querySelector('[aria-disabled="true"]')).not.toBeNull()
      expect(itemsOf(container)[2].querySelector('[aria-disabled]')).toBeNull()
    })

    it('exposes a disabled step of a read only stepper with aria-disabled as well', () => {
      const { container } = renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'account' ? { ...step, disabled: true } : step))} defaultValue="billing" />)

      expect(screen.queryByRole('button')).not.toBeInTheDocument()
      expect(itemsOf(container)[0].querySelector('[aria-disabled="true"]')).not.toBeNull()
    })

    it('keeps the list item attributes on a step that is a button', () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="billing" onValueChange={vi.fn()} />)

      expect(itemsOf(container)[2]).toHaveAttribute('aria-current', 'step')
      expect(itemsOf(container)[0]).toHaveAttribute('data-state', 'complete')
    })
  })

  describe('controlled and uncontrolled', () => {
    it('stays where it is when controlled, until the value changes', async () => {
      const onValueChange = vi.fn()
      const { container, rerender } = render(<Stepper steps={steps} value="billing" onValueChange={onValueChange} />)

      await userEvent.setup().click(screen.getByRole('button', { name: /^Conta/ }))

      expect(onValueChange).toHaveBeenCalledWith('account')
      expect(statesOf(container)).toEqual(['complete', 'complete', 'current', 'upcoming'])

      rerender(<Stepper steps={steps} value="account" onValueChange={onValueChange} />)

      expect(statesOf(container)).toEqual(['current', 'upcoming', 'upcoming', 'upcoming'])
    })

    it('follows a controlled value that the app changes by itself, as with a Next button', async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const Flow = () => {
        const [value, setValue] = useState('account')

        return (
          <>
            <Stepper steps={steps} value={value} onValueChange={onValueChange} />
            <button type="button" onClick={() => setValue('profile')}>Next</button>
          </>
        )
      }
      const { container } = render(<Flow />)

      expect(statesOf(container)).toEqual(['current', 'upcoming', 'upcoming', 'upcoming'])

      await user.click(screen.getByRole('button', { name: 'Next' }))

      expect(statesOf(container)).toEqual(['complete', 'current', 'upcoming', 'upcoming'])
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('moves back and forth when the app keeps the value', async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = renderWithProviders(<Controlled onValueChange={onValueChange} />)

      await user.click(screen.getByRole('button', { name: /^Perfil/ }))

      expect(statesOf(container)).toEqual(['complete', 'current', 'upcoming', 'upcoming'])
      expect(slotOf(container, 'stepper-summary')).toHaveTextContent('Etapa 2 de 4')
      expect(onValueChange).toHaveBeenCalledWith('profile')
      expect(screen.getAllByRole('button')).toHaveLength(1)
    })

    it('keeps its own value when uncontrolled and moves on a click', async () => {
      const user = userEvent.setup()
      const onValueChange = vi.fn()
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="review" onValueChange={onValueChange} />)

      await user.click(screen.getByRole('button', { name: /^Perfil/ }))

      expect(statesOf(container)).toEqual(['complete', 'current', 'upcoming', 'upcoming'])
      expect(onValueChange).toHaveBeenCalledWith('profile')
    })

    it('does not call onValueChange when the value does not change', () => {
      const onValueChange = vi.fn()

      renderWithProviders(<Stepper steps={steps} defaultValue="profile" onValueChange={onValueChange} />)

      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('is a read only stepper when uncontrolled with no handler, whatever the moment', async () => {
      const { container } = renderWithProviders(<Stepper steps={steps} defaultValue="review" />)

      await userEvent.setup().click(itemsOf(container)[0])

      expect(statesOf(container)).toEqual(['complete', 'complete', 'complete', 'current'])
    })
  })

  describe('accessibility', () => {
    it('has no axe violations read only, with every state', async () => {
      const { container } = renderWithProviders(
        <Stepper
          steps={[
            { value: 'a', label: 'Conta', description: 'E-mail' },
            { value: 'b', label: 'Perfil', optional: true, error: true },
            { value: 'c', label: 'Pagamento', disabled: true },
            { value: 'd', label: 'Revisão' }
          ]}
          defaultValue="c"
        />
      )

      expect(await axe(container)).toHaveNoViolations()
    })

    it('has no axe violations when interactive, linear and not linear', async () => {
      const { container, rerender } = renderWithProviders(<Stepper steps={steps} defaultValue="profile" onValueChange={vi.fn()} />)

      expect(await axe(container)).toHaveNoViolations()

      rerender(<Stepper steps={steps.map((step) => (step.value === 'review' ? { ...step, disabled: true } : step))} defaultValue="profile" linear={false} onValueChange={vi.fn()} />)

      expect(await axe(container)).toHaveNoViolations()
    })

    it('has no axe violations in the vertical orientation, small, with an error in the current step', async () => {
      const { container } = renderWithProviders(<Stepper steps={steps.map((step) => (step.value === 'profile' ? { ...step, error: true } : step))} defaultValue="profile" orientation="vertical" size="sm" onValueChange={vi.fn()} />)

      expect(await axe(container)).toHaveNoViolations()
    })

    it('has no axe violations with no current step', async () => {
      const { container } = renderWithProviders(<Stepper steps={steps} value="nowhere" />)

      expect(await axe(container)).toHaveNoViolations()
    })
  })
})
