import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { ExpandToggle } from '@components/common/Table/subcomponentes/ExpandToggle/index.tsx'

describe('ExpandToggle', () => {
  it('is a button that does not submit a form, with aria-expanded and an icon that is hidden from readers', () => {
    renderWithProviders(<ExpandToggle expanded={false} aria-label="Mostrar" />)
    const button = screen.getByRole('button', { name: 'Mostrar' })

    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).not.toHaveAttribute('aria-controls')
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(button.querySelector('svg')).toHaveAttribute('data-slot', 'table-expand-icon')
    expect(button).toHaveAttribute('data-slot', 'table-expand-toggle')
  })

  it('points to what it controls when it is expanded', () => {
    const { rerender } = renderWithProviders(<ExpandToggle expanded={false} aria-label="Mostrar" />)

    expect(screen.getByRole('button')).not.toHaveAttribute('aria-controls')

    rerender(<ExpandToggle expanded controls="detail" aria-label="Ocultar" />)

    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button')).toHaveAttribute('aria-controls', 'detail')
  })

  it('merges the class, the style and the handlers of the caller, and keeps its own slot', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(<ExpandToggle expanded={false} aria-label="Mostrar" className="mine" style={{ margin: '2px' }} onClick={onClick} data-slot="other" />)
    const button = screen.getByRole('button')

    await user.click(button)

    expect(button.className.split(' ').at(-1)).toBe('mine')
    expect(button.style.margin).toBe('2px')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(button).toHaveAttribute('data-slot', 'table-expand-toggle')
  })

  it('has no axe violations in either state', async () => {
    const { container } = renderWithProviders(
      <>
        <ExpandToggle expanded={false} aria-label="Mostrar detalhes" />
        <ExpandToggle expanded controls="x" aria-label="Ocultar detalhes" />
        <div id="x" />
      </>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
