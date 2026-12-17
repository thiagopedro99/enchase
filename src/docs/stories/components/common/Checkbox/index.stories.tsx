import { useState } from 'react'
import { Checkbox } from 'enchase'
import { channels, defaultDisabled, defaultIndeterminate } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

const SelectAllDemo = () => {
  const [selected, setSelected] = useState([channels[0]])
  const all = selected.length === channels.length

  return (
    <div style={{ display: 'grid', gap: '0.25rem' }}>
      <Checkbox label="All channels" checked={all} indeterminate={selected.length > 0 && !all} onChange={() => setSelected(all ? [] : channels)} />
      <div style={{ display: 'grid', gap: '0.25rem', paddingInlineStart: '1.75rem' }}>
        {channels.map((channel) => (
          <Checkbox key={channel} label={channel} checked={selected.includes(channel)} onChange={() => setSelected(selected.includes(channel) ? selected.filter((value) => value !== channel) : [...selected, channel])} />
        ))}
      </div>
    </div>
  )
}

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: {
    label: 'I accept the terms',
    disabled: defaultDisabled,
    indeterminate: defaultIndeterminate
  },
  parameters: {
    docs: {
      description: {
        component: 'A styled native checkbox, with a clickable label and an animated check mark. It accepts `ref` and the attributes of the `<input>`. With `indeterminate` it shows the mixed state of a box that summarizes other boxes, such as a select all (see the SelectAll story). With `aria-invalid="true"` the box of an unchecked checkbox takes the color of the error on its border. With `error` the checkbox is marked as invalid by itself and the message shows under the label, and `helperText` shows a hint in the same place. Both sit outside the `<label>`, so the accessible name stays the label text. To choose among several options, use the `CheckboxGroup`. In your own tests, `getByRole` with the role `checkbox` and the label as the name finds the control, and in jsdom both `userEvent.click` and `fireEvent.click` toggle it. In a real browser `click()`, `check()` and `setChecked()` of Playwright, and `userEvent.click` of the browser mode of Vitest, toggle it as well: the `<input>` is fully transparent, but it has the size of the box and sits over it, so it counts as visible and the click lands on it. Clicking the label text toggles it too, and so does focusing the control and pressing Space; `isChecked()` reads its state without a click. A locator for the box itself (`[data-slot="checkbox-box"]`) is covered by the input, so Playwright refuses to click it with `<input> intercepts pointer events`: click the input, the label or its text.'
      }
    }
  },
  argTypes: {
    label: {
      description: 'Text of the label. Clicking it also checks the box.',
      control: 'text'
    },
    error: {
      description: 'Error message. Marks the checkbox as invalid (aria-invalid), so an unchecked box takes the color of the error on its border, and shows the message under the label, announced as an alert. It replaces the helperText. The message sits outside the `<label>`, in the `<span data-slot="checkbox-field">` that always wraps the label, so the input is never rebuilt when a message comes or goes.',
      control: 'text'
    },
    helperText: {
      description: 'Helper text under the label, aligned with its text. It is tied to the checkbox by aria-describedby and disappears when there is an error.',
      control: 'text'
    },
    disabled: {
      description: 'Disables the box and blocks checking it.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    indeterminate: {
      description: 'Shows the mixed state, for a box that summarizes other boxes. It sets the `indeterminate` property of the native input, so assistive technology reads it as mixed, and it does not change `checked`. A click does not clear it: do that in `onChange`. The property is set on the client, so a mixed box that is rendered on the server looks checked or unchecked until the page hydrates.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    defaultChecked: {
      description: 'Initial checked state, for use without external control. See the Checked story.',
      control: false
    },
    checked: {
      description: 'Checked state when the component is controlled. It also requires onChange.',
      control: false
    },
    wrapperClassName: {
      description: 'Class of the root (data-slot="checkbox"). className stays on the native input (data-slot="checkbox-input"). With a message, it still goes on the `<label>`, inside the column, and not on the outer `<span data-slot="checkbox-field">`.',
      control: 'text'
    },
    wrapperStyle: {
      description: 'Style of the root (data-slot="checkbox"). style stays on the native input. With a message, it still goes on the `<label>`, inside the column, and not on the outer `<span data-slot="checkbox-field">`.',
      control: false
    },
    animation: {
      description: 'Animation of the check mark, which grows with a short pop. false turns it off; { tuning: { duration, scale } } sets the duration in seconds and the initial scale.',
      control: false,
      table: { type: { summary: 'false | { recipe, tuning }' }, defaultValue: { summary: 'pop' } }
    }
  }
} satisfies Meta<typeof Checkbox>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Checked: Story = {
  args: { defaultChecked: true }
}

export const Disabled: Story = {
  args: { disabled: true }
}

export const DisabledChecked: Story = {
  args: { disabled: true, defaultChecked: true }
}

export const Invalid: Story = {
  args: { 'aria-invalid': true }
}

export const WithHelperText: Story = {
  args: { helperText: 'You can read the terms in your account at any time' }
}

export const WithError: Story = {
  args: { error: 'Accept the terms to continue' }
}

export const Indeterminate: Story = {
  args: { indeterminate: true }
}

export const SelectAll: Story = {
  render: () => <SelectAllDemo />
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The border of an unchecked box under the pointer takes its color from `--enchase-checkbox-box-border-color-hover`, which is the color at rest when the hook is not set. Here it turns to the primary color. A checked box, a box with an error and a disabled one keep their own colors. The fill of a checked or mixed box under the pointer takes `--enchase-checkbox-box-background-checked-hover`, which is the fill at rest when the hook is not set: here it turns to the hover color of the primary role.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '0.25rem', '--enchase-checkbox-box-border-color-hover': 'var(--enchase-color-primary)', '--enchase-checkbox-box-background-checked-hover': 'var(--enchase-color-primary-hover)' } as CSSProperties}>
      <Checkbox label="Receive the newsletter" />
      <Checkbox label="Accept the terms" defaultChecked />
    </div>
  )
}
