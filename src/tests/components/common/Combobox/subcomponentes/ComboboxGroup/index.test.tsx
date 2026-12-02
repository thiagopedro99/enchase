import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import { axe } from '@tests/axe.ts'

import { ComboboxGroup } from '@components/common/Combobox/subcomponentes/ComboboxGroup/index.tsx'

describe('ComboboxGroup', () => {
  it('is a group named by its heading, with the heading first and the options after it', () => {
    renderWithProviders(
      <div role="listbox" aria-label="Cities">
        <ComboboxGroup id="cities-group-0" label="Brazil">
          <div role="option" aria-selected="false">
            Rio
          </div>
        </ComboboxGroup>
      </div>
    )
    const group = screen.getByRole('group', { name: 'Brazil' })

    expect(group).toHaveAttribute('data-slot', 'combobox-group')
    expect(group.firstElementChild).toHaveAttribute('id', 'cities-group-0')
    expect(group.firstElementChild).toHaveAttribute('data-slot', 'combobox-group-label')
    expect(group.firstElementChild).toHaveTextContent('Brazil')
    expect(within(group).getByRole('option', { name: 'Rio' })).toBeInTheDocument()
  })

  it('has no axe violations inside a listbox', async () => {
    renderWithProviders(
      <div role="listbox" aria-label="Cities">
        <ComboboxGroup id="cities-group-0" label="Brazil">
          <div role="option" aria-selected="false">
            Rio
          </div>
        </ComboboxGroup>
      </div>
    )

    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})
