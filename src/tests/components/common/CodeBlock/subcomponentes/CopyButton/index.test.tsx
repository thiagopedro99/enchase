import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { CopyButton } from '@components/common/CodeBlock/subcomponentes/CopyButton/index.tsx'

describe('CopyButton', () => {
  it('is a button that is not a submit, named by its label', () => {
    renderWithProviders(<CopyButton status="idle" label="Copiar código" onCopy={vi.fn()} />)
    const button = screen.getByRole('button', { name: 'Copiar código' })

    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-slot', 'code-block-copy')
  })

  it('calls onCopy with a click and with the keyboard', async () => {
    const user = userEvent.setup()
    const onCopy = vi.fn()
    renderWithProviders(<CopyButton status="idle" label="Copiar código" onCopy={onCopy} />)

    await user.click(screen.getByRole('button'))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(onCopy).toHaveBeenCalledTimes(3)
  })

  it('draws a different icon in each state, hidden from assistive technology, and keeps the name', () => {
    const { container, rerender } = renderWithProviders(<CopyButton status="idle" label="Copiar código" onCopy={vi.fn()} />)
    const icon = () => container.querySelector('svg') as SVGElement

    expect(icon()).toHaveAttribute('aria-hidden', 'true')
    expect(icon().getAttribute('data-icon')).toBeNull()

    rerender(<CopyButton status="copied" label="Copiar código" onCopy={vi.fn()} />)

    expect(icon()).toHaveAttribute('data-icon', 'check')
    expect(screen.getByRole('button', { name: 'Copiar código' })).toHaveAttribute('data-state', 'copied')

    rerender(<CopyButton status="failed" label="Copiar código" onCopy={vi.fn()} />)

    expect(icon()).toHaveAttribute('data-icon', 'alert-triangle')
    expect(screen.getByRole('button', { name: 'Copiar código' })).toHaveAttribute('data-state', 'failed')
  })

  it('has no axe violations in each state', async () => {
    const { container } = renderWithProviders(
      <div>
        <CopyButton status="idle" label="Copiar" onCopy={vi.fn()} />
        <CopyButton status="copied" label="Copiar" onCopy={vi.fn()} />
        <CopyButton status="failed" label="Copiar" onCopy={vi.fn()} />
      </div>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
