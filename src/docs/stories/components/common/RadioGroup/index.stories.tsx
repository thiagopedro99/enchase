import { useState } from 'react'
import { RadioGroup } from 'enchase'
import { defaultOrientation, plans, plansWithLockedTeam } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

const ControlledDemo = () => {
  const [plan, setPlan] = useState('pro')

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <RadioGroup label="Plan" options={plans} value={plan} onValueChange={setPlan} />
      <div style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>Chosen value: {plan}</div>
    </div>
  )
}

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  args: {
    label: 'Plan',
    options: plans,
    orientation: defaultOrientation,
    disabled: false,
    required: false
  },
  parameters: {
    docs: {
      description: {
        component:
          'A group of radio buttons to choose one among a few alternatives that fit on the screen at once; for many, use the `Select`. It builds a `<fieldset>` with `role="radiogroup"`, a title, helper text and an error message, like the other fields. Each option is a native `<input type="radio">` with the same `name`, so the keyboard already works: Tab enters the group, and the arrow keys move to an option and check it. It accepts `ref`, which goes to the `<fieldset>`, and the attributes of the `<fieldset>`; `className` and `style` also go to it. In your own tests, `getByRole` with the role `radio` and the label as the name finds the control, and in jsdom both `userEvent.click` and `fireEvent.click` check it. In a real browser `click()` and `check()` of Playwright, and `userEvent.click` of the browser mode of Vitest, check it as well: the `<input>` of each option is fully transparent, but it has the size of the ring and sits over it, so it counts as visible and the click lands on it. Clicking the text of the option checks it too, and so does focusing the control and pressing Space; `isChecked()` reads its state without a click. A radio cannot be unchecked by a click, so `setChecked(false)` on one still fails. A locator for the ring itself (`[data-slot="radio-group-control"]`) is covered by the input, so Playwright refuses to click it with `<input> intercepts pointer events`: click the input, the option or its text.'
      }
    }
  },
  argTypes: {
    options: {
      description: 'Options of the group, each one with `value`, `label` and, optionally, `disabled`. The order of the array is the order on the screen.',
      control: 'object'
    },
    label: {
      description: 'Title of the group, rendered as the `<legend>` of the `<fieldset>`. Without a visible title, pass aria-label to the group.',
      control: 'text'
    },
    name: {
      description: 'Name of the field in the form, the same for all the options. Without it, the group uses a generated name, which keeps the options linked to each other and separates one group from another.',
      control: 'text'
    },
    value: {
      description: 'Value of the checked option when the group is controlled. It also requires onValueChange. To control it with none checked, pass an empty string. See the Controlled story.',
      control: false
    },
    defaultValue: {
      description: 'Value of the option checked at the start, for use without external control. See the WithDefaultValue story.',
      control: 'text'
    },
    onValueChange: {
      description: 'Called with the value of the option the user just checked, by click or with the arrow keys of the keyboard.',
      control: false
    },
    required: {
      description: 'Requires a checked option when the form is submitted and tells screen readers with aria-required.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    error: {
      description: 'Error message. Marks the group as invalid (aria-invalid), paints the title and the options red and is announced as an alert. It replaces the helperText.',
      control: 'text'
    },
    helperText: {
      description: 'Helper text under the group. It is tied to the group by aria-describedby and disappears when there is an error.',
      control: 'text'
    },
    orientation: {
      description: 'Direction of the list: vertical stacks the options and horizontal puts them side by side, wrapping to a new line when there is not enough room.',
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
      table: { defaultValue: { summary: `'${defaultOrientation}'` } }
    },
    disabled: {
      description: 'Disables all the options of the group.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    animation: {
      description: 'Animation of the dot of the checked option, which grows with a short pop. false turns it off; { tuning: { duration, scale } } sets the duration in seconds and the initial scale.',
      control: false,
      table: { type: { summary: 'false | { recipe, tuning }' }, defaultValue: { summary: 'pop' } }
    }
  }
} satisfies Meta<typeof RadioGroup>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithDefaultValue: Story = {
  args: { defaultValue: 'pro' }
}

export const Horizontal: Story = {
  args: { orientation: 'horizontal', options: plans.slice(0, 2), defaultValue: 'free' }
}

export const WithHelperText: Story = {
  args: { helperText: 'You can switch plans whenever you want', defaultValue: 'free' }
}

export const WithError: Story = {
  args: { error: 'Choose a plan to continue', required: true }
}

export const DisabledOption: Story = {
  args: { options: plansWithLockedTeam, defaultValue: 'free' }
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'pro' }
}

export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ControlledDemo />
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The circle of the checked option is filled with `--enchase-radio-group-control-background-checked`, transparent by default, and a disabled option keeps it transparent. Here it is filled with the primary color and the dot is drawn in the on-primary color, with `--enchase-radio-group-dot-border-color`. Under the pointer, the border of an unchecked circle takes `--enchase-radio-group-control-border-color-hover` and the fill of a checked one `--enchase-radio-group-control-background-checked-hover`, and both fall back to what the circle has at rest: here the border turns to the primary color and the fill to its hover color. An option of an invalid group and a disabled one keep their own colors.'
      }
    }
  },
  render: () => (
    <div style={{ '--enchase-radio-group-control-background-checked': 'var(--enchase-color-primary)', '--enchase-radio-group-dot-border-color': 'var(--enchase-color-on-primary)', '--enchase-radio-group-control-border-color-hover': 'var(--enchase-color-primary)', '--enchase-radio-group-control-background-checked-hover': 'var(--enchase-color-primary-hover)' } as CSSProperties}>
      <RadioGroup label="Plan" options={plans} defaultValue="pro" />
    </div>
  )
}
