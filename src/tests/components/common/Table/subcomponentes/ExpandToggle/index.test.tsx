import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { ExpandToggle } from '@components/common/Table/subcomponentes/ExpandToggle/index.tsx'

describe('ExpandToggle', () => {
  it('is a button that does not submit a form, with aria-expanded and an icon that is hidden from readers', () => {
    renderWithProviders(<ExpandToggle expanded={false} label="Mostrar" />)
    const button = screen.getByRole('button', { name: 'Mostrar' })

    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).not.toHaveAttribute('aria-controls')
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(button.querySelector('svg')).toHaveAttribute('data-slot', 'table-expand-icon')
    expect(button).toHaveAttribute('data-slot', 'table-expand-toggle')
  })

  it('takes its name from its own hidden text, and puts the text of the row after it when it is told which element names the row', () => {
    renderWithProviders(
      <>
        <p id="row">#4821</p>
        <ExpandToggle expanded={false} label="Mostrar detalhes" labelledBy="row" />
        <ExpandToggle expanded={false} label="Ocultar detalhes" />
      </>
    )
    const [first, second] = screen.getAllByRole('button')

    expect(first).toHaveAccessibleName('Mostrar detalhes #4821')
    expect(first.getAttribute('aria-labelledby')?.split(' ')[1]).toBe('row')
    expect(document.getElementById(first.getAttribute('aria-labelledby')?.split(' ')[0] as string)).toHaveTextContent('Mostrar detalhes')
    expect(second).toHaveAccessibleName('Ocultar detalhes')
    expect(second).not.toHaveAttribute('aria-labelledby')
    expect(second).not.toHaveAttribute('aria-label')
  })

  it('points to what it controls when it is expanded', () => {
    const { rerender } = renderWithProviders(<ExpandToggle expanded={false} label="Mostrar" />)

    expect(screen.getByRole('button')).not.toHaveAttribute('aria-controls')

    rerender(<ExpandToggle expanded controls="detail" label="Ocultar" />)

    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button')).toHaveAttribute('aria-controls', 'detail')
  })

  it('merges the class, the style and the handlers of the caller, and keeps its own slot', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(<ExpandToggle expanded={false} label="Mostrar" className="mine" style={{ margin: '2px' }} onClick={onClick} data-slot="other" />)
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
        <ExpandToggle expanded={false} label="Mostrar detalhes" labelledBy="row" />
        <ExpandToggle expanded controls="x" label="Ocultar detalhes" />
        <div id="x" />
        <p id="row">#1</p>
      </>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
