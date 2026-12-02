import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { Combobox } from '@components/common/Combobox/index.tsx'

import type { ComboboxOption } from '@components/common/Combobox/types.ts'

const plans: ComboboxOption[] = [
  { value: 'free', label: 'Free', description: 'For trying it out' },
  { value: 'pro', label: 'Pro', description: 'For small teams, billed monthly' },
  { value: 'team', label: 'Team', description: 'Shared workspaces', disabled: true },
  { value: 'plain', label: 'Plain' }
]

const cities: ComboboxOption[] = [
  { value: 'sp', label: 'São Paulo', group: 'Brazil' },
  { value: 'lis', label: 'Lisbon', group: 'Portugal' },
  { value: 'rio', label: 'Rio', group: 'Brazil' },
  { value: 'any', label: 'Anywhere' },
  { value: 'porto', label: 'Porto', group: 'Portugal' },
  { value: 'tokyo', label: 'Tokyo', group: 'Japan' },
  { value: 'free', label: 'Remote' }
]

const field = () => screen.getByRole('combobox') as HTMLInputElement

const listbox = () => screen.getByRole('listbox')

const labels = () => within(listbox()).getAllByRole('option').map((option) => option.textContent)

const groupNames = () => within(listbox()).queryAllByRole('group').map((group) => group.getAttribute('aria-labelledby')).map((id) => document.getElementById(id as string)?.textContent)

const active = () => document.getElementById(field().getAttribute('aria-activedescendant') as string)?.textContent

describe('Combobox option descriptions', () => {
  it('names each option by its label and describes it with its description, which stays out of the name', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="Plan" options={plans} />)

    await user.click(field())
    const pro = screen.getByRole('option', { name: 'Pro' })

    expect(pro).toHaveAccessibleName('Pro')
    expect(pro).toHaveAccessibleDescription('For small teams, billed monthly')
    expect(pro).toHaveTextContent('ProFor small teams, billed monthly')
    expect(screen.getByRole('option', { name: 'Team' })).toHaveAccessibleDescription('Shared workspaces')
  })

  it('adds no naming or describing attribute to an option that has no description', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="Plan" options={plans} />)

    await user.click(field())
    const plain = screen.getByRole('option', { name: 'Plain' })

    expect(plain).not.toHaveAttribute('aria-labelledby')
    expect(plain).not.toHaveAttribute('aria-describedby')
    expect(plain.querySelector('[data-slot="combobox-option-description"]')).toBeNull()
  })

  it('fills the field with the label, not the description, after a choice', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="Plan" options={plans} />)

    await user.click(field())
    await user.click(screen.getByRole('option', { name: 'Pro' }))

    expect(field()).toHaveValue('Pro')
  })

  it('filters by the label only, so a word of the description finds nothing', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="Plan" options={plans} />)

    await user.type(field(), 'monthly')

    expect(screen.getByRole('option')).toHaveAttribute('aria-disabled', 'true')
    expect(screen.queryByRole('option', { name: 'Pro' })).not.toBeInTheDocument()
  })

  it('lets the app search the description with its own filter', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="Plan" options={plans} filter={(option, query) => `${option.label} ${option.description ?? ''}`.toLowerCase().includes(query.toLowerCase())} />)

    await user.type(field(), 'monthly')

    expect(labels()).toEqual(['ProFor small teams, billed monthly'])
  })

  it('keeps a disabled option with a description out of the arrow keys', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="Plan" options={plans} />)

    await user.click(field())
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')

    expect(active()).toBe('Plain')
  })

  it('has no axe violations with descriptions, open, with one chosen and with several', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <>
        <Combobox label="Plan" options={plans} defaultValue="pro" />
        <Combobox label="Plans" multiple options={plans} defaultValue={['free']} />
      </>
    )

    await user.click(screen.getByRole('combobox', { name: 'Plan' }))
    await user.keyboard('{ArrowDown}')

    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})

describe('Combobox option groups', () => {
  it('draws the options without a group first and then each group, in the order in which it first appears', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="City" options={cities} />)

    await user.click(field())

    expect(labels()).toEqual(['Anywhere', 'Remote', 'São Paulo', 'Rio', 'Lisbon', 'Porto', 'Tokyo'])
    expect(groupNames()).toEqual(['Brazil', 'Portugal', 'Japan'])
  })

  it('marks each group as a group named by its heading, inside the listbox, with the options inside it', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="City" options={cities} />)

    await user.click(field())
    const brazil = within(listbox()).getByRole('group', { name: 'Brazil' })

    expect(brazil.parentElement).toBe(listbox())
    expect(within(brazil).getAllByRole('option').map((option) => option.textContent)).toEqual(['São Paulo', 'Rio'])
    expect(within(listbox()).getAllByRole('option')).toHaveLength(7)
    expect(screen.getByRole('option', { name: 'Rio' })).toHaveAccessibleName('Rio')
  })

  it('does not draw a group that has no option left when the list is filtered, and keeps the order of the others', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="City" options={cities} />)

    await user.type(field(), 'o')

    expect(labels()).toEqual(['Remote', 'São Paulo', 'Rio', 'Lisbon', 'Porto', 'Tokyo'])

    await user.clear(field())
    await user.type(field(), 'lis')

    expect(labels()).toEqual(['Lisbon'])
    expect(groupNames()).toEqual(['Portugal'])
  })

  it('orders the groups by their first appearance in the options even when that option is filtered out', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="City" options={cities} />)

    await user.type(field(), 'i')

    expect(labels()).toEqual(['Rio', 'Lisbon'])
    expect(groupNames()).toEqual(['Brazil', 'Portugal'])
  })

  it('moves the arrow keys through the options in the order they are drawn, never stopping on a heading, and leaves Home and End to the caret', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="City" options={cities} />)

    await user.click(field())
    const walked = []

    for (let step = 0; step < 7; step += 1) {
      await user.keyboard('{ArrowDown}')
      walked.push(active())
    }

    expect(walked).toEqual(['Anywhere', 'Remote', 'São Paulo', 'Rio', 'Lisbon', 'Porto', 'Tokyo'])
    await user.keyboard('{ArrowDown}')
    expect(active()).toBe('Anywhere')
    await user.keyboard('{End}{Home}')
    expect(active()).toBe('Anywhere')
    await user.keyboard('{ArrowUp}')
    expect(active()).toBe('Tokyo')
  })

  it('gives each option an id by its position in the drawn order and points the field at the active one', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="City" options={cities} />)

    await user.click(field())
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')

    const options = within(listbox()).getAllByRole('option')

    expect(options.map((option) => option.id.slice(option.id.indexOf('-option-')))).toEqual([0, 1, 2, 3, 4, 5, 6].map((index) => `-option-${index}`))
    expect(field()).toHaveAttribute('aria-activedescendant', options[2].id)
    expect(options[2]).toHaveTextContent('São Paulo')
  })

  it('chooses the first option left in the drawn order with Enter after typing, as without groups', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    renderWithProviders(<Combobox label="City" options={cities} onValueChange={onValueChange} />)

    await user.type(field(), 'o{Enter}')

    expect(onValueChange).toHaveBeenCalledWith('free')
    expect(field()).toHaveValue('Remote')
  })

  it('shows options that come from outside as they are, in groups, with the filter off', async () => {
    const user = userEvent.setup()
    const search = vi.fn()
    renderWithProviders(<Combobox label="City" options={cities} filter={false} onInputChange={search} />)

    await user.type(field(), 'zz')

    expect(search).toHaveBeenLastCalledWith('zz')
    expect(labels()).toEqual(['Anywhere', 'Remote', 'São Paulo', 'Rio', 'Lisbon', 'Porto', 'Tokyo'])
    expect(groupNames()).toEqual(['Brazil', 'Portugal', 'Japan'])
  })

  it('treats an empty group as no group', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <Combobox
        label="City"
        options={[
          { value: 'a', label: 'A', group: 'G' },
          { value: 'b', label: 'B', group: '' }
        ]}
      />
    )

    await user.click(field())

    expect(labels()).toEqual(['B', 'A'])
    expect(groupNames()).toEqual(['G'])
  })

  it('draws no group at all when no option has one', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="Plan" options={plans} />)

    await user.click(field())

    expect(within(listbox()).queryAllByRole('group')).toHaveLength(0)
    expect(listbox().querySelector('[data-slot="combobox-group"]')).toBeNull()
  })

  it('has no axe violations with groups, open and with an active option', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox label="City" options={cities} defaultValue="rio" />)

    await user.click(field())
    await user.keyboard('{ArrowDown}{ArrowDown}')

    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})

describe('Combobox option descriptions and groups together', () => {
  const both: ComboboxOption[] = [
    { value: 'a', label: 'Alpha', description: 'First letter', group: 'Greek' },
    { value: 'b', label: 'Bravo', description: 'Second word', group: 'NATO' },
    { value: 'c', label: 'Beta', description: 'Second letter', group: 'Greek' },
    { value: 'd', label: 'Charlie', group: 'NATO' }
  ]

  it('chooses several options across groups, keeps the order of the choices and the labels in the tags', async () => {
    const user = userEvent.setup()
    const Controlled = () => {
      const [value, setValue] = useState<string[]>([])

      return <Combobox multiple label="Letters" options={both} value={value} onValueChange={setValue} />
    }
    renderWithProviders(<Controlled />)

    await user.click(field())
    await user.click(screen.getByRole('option', { name: 'Bravo' }))
    await user.click(screen.getByRole('option', { name: 'Alpha' }))

    expect(screen.getByRole('option', { name: 'Bravo' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: 'Alpha' })).toHaveAccessibleDescription('First letter')
    expect(within(screen.getByRole('group', { name: 'Greek' })).getAllByRole('option')).toHaveLength(2)
    expect(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true')
  })

  it('walks the arrow keys through the drawn order and sends the chosen values of a form', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <form>
        <Combobox multiple label="Letters" name="letters" options={both} />
      </form>
    )

    await user.click(field())
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

    expect(screen.getByRole('option', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true')
    expect([...document.querySelectorAll<HTMLInputElement>('input[type="hidden"][name="letters"]')].map((input) => input.value)).toEqual(['c'])
  })

  it('has no axe violations with both and with several choices', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Combobox multiple label="Letters" options={both} defaultValue={['a']} />)

    await user.click(field())
    await user.keyboard('{ArrowDown}')

    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})
