import { useEffect, useRef, useState } from 'react'
import { Button, Flex, Input, Select, UIProvider } from 'enchase'
import { en, ptBR } from 'enchase/locales'
import { Stepper } from 'enchase/experimental/stepper'
import { checkoutSteps, defaultLinear, defaultOrientation, defaultSize, describedSteps, importSteps, orientations, sizes, spanishLabels, teamSizes, withErrorSteps, wizardSteps } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

const noteStyle = { fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }

const InteractiveDemo = () => {
  const [value, setValue] = useState('payment')

  return (
    <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <Stepper ariaLabel="Checkout" steps={checkoutSteps} value={value} onValueChange={setValue} />
      <div style={noteStyle}>Current step: {value}</div>
      <Flex gap="0.5rem" wrap>
        <Button variant="outline" size="sm" onClick={() => setValue('review')}>
          Jump to review
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setValue('cart')}>
          Start again
        </Button>
      </Flex>
    </div>
  )
}

const NonLinearDemo = () => {
  const [value, setValue] = useState('map')

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <Stepper ariaLabel="Import" steps={importSteps} value={value} onValueChange={setValue} linear={false} />
      <div style={noteStyle}>Current step: {value}</div>
    </div>
  )
}

const WizardDemo = () => {
  const [value, setValue] = useState('account')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [size, setSize] = useState('')
  const [attempted, setAttempted] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const index = wizardSteps.findIndex((step) => step.value === value)
  const missingName = attempted && name.trim() === ''
  const steps = wizardSteps.map((step) => (step.value === 'profile' && missingName ? { ...step, error: true } : step))
  const last = index === wizardSteps.length - 1

  useEffect(() => {
    if (moved.current) heading.current?.focus()

    moved.current = true
  }, [value])

  const next = () => {
    if (value === 'profile' && name.trim() === '') {
      setAttempted(true)

      return
    }

    setValue(wizardSteps[index + 1].value)
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem', maxInlineSize: '40rem' }}>
      <Stepper ariaLabel="Sign up" steps={steps} value={value} onValueChange={setValue} />

      <section aria-labelledby="wizard-title" style={{ display: 'grid', gap: '1rem' }}>
        <h3 id="wizard-title" ref={heading} tabIndex={-1} style={{ margin: 0 }}>
          {wizardSteps[index].label}
        </h3>

        {value === 'account' && <Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} fullWidth />}
        {value === 'profile' && <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} error={missingName ? 'Tell us your name to go on' : undefined} required fullWidth />}
        {value === 'plan' && <Select label="Team size" placeholder="Choose" options={teamSizes} value={size} onChange={(event) => setSize(event.target.value)} fullWidth />}
        {value === 'review' && (
          <ul style={{ margin: 0, paddingInlineStart: '1.25rem' }}>
            <li>Email: {email || 'not given'}</li>
            <li>Name: {name || 'not given'}</li>
            <li>Team size: {teamSizes.find((option) => option.value === size)?.label ?? 'not given'}</li>
          </ul>
        )}
      </section>

      <Flex gap="0.5rem" justify="between">
        <Button variant="outline" disabled={index === 0} onClick={() => setValue(wizardSteps[index - 1].value)}>
          Back
        </Button>
        <Button onClick={last ? () => setValue('account') : next}>{last ? 'Finish' : 'Next'}</Button>
      </Flex>
    </div>
  )
}

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The indicator of a process in steps, such as a sign up, a checkout or an import: it shows the steps, which one is the current one, which ones are behind, and lets the user go back to a step already visited. It does not draw the content of each step nor the Back and Next buttons: they belong to the app, which keeps the current step and passes it in `value`. It is experimental: import it from `enchase/experimental/stepper`, and its props, hooks and `data-slot` names may change in a minor version. It is a `<nav>` with an ordered list, one `<li>` per step, and the current one has `aria-current="step"`. The state of each step (complete, current, to do, with an error) is also written in visually hidden text, so it never depends on color or on the icon alone: the marker shows the number of the step, a check when it is complete and an alert when it has an error. It is read only until `onValueChange` is passed: then the complete steps become buttons that go back to them, in the natural Tab order (it is not a tab list, so there are no arrow keys). The steps to do only become buttons with `linear={false}`. In a narrow container the labels of the steps that are not the current one are hidden (they stay for screen readers) and a "Step 2 of 4" text shows up, by a container query, with no script: the steps need `--enchase-stepper-step-min-width` each. The texts come in English and Portuguese from the `locale` of the provider, and `labels` replaces them. It accepts `ref`, which goes to the `<nav>`, and the attributes of the `<nav>`.'
      }
    }
  },
  args: {
    steps: checkoutSteps,
    value: 'shipping',
    linear: defaultLinear,
    orientation: defaultOrientation,
    size: defaultSize,
    ariaLabel: 'Checkout'
  },
  argTypes: {
    steps: {
      description:
        'The steps, in order. Each one has a `value` (its identity, which `value` and `onValueChange` use), a `label` (text or elements), and optionally a `description` (shown under the label), `optional` (writes "(optional)" next to the label), `error` (marks the step as having a problem, in any position, whether it is behind, current or ahead) and `disabled` (takes the step out of the navigation and exposes it as unavailable). The steps before the current one are complete, the current one is current and the ones after it are to do.',
      control: 'object',
      table: { type: { summary: '{ value: string; label: ReactNode; description?: ReactNode; optional?: boolean; error?: boolean; disabled?: boolean }[]' } }
    },
    value: {
      description: 'The current step, when the app holds it. A value that is not one of the steps leaves everything to do, with no current step. Pass `onValueChange` as well to let the user go back.',
      control: 'select',
      options: checkoutSteps.map((step) => step.value),
      table: { type: { summary: 'string' } }
    },
    defaultValue: {
      description: 'The current step at the start, for use without external control. Without it, the first step is the current one. With `onValueChange`, a click on a complete step moves it.',
      control: false,
      table: { type: { summary: 'string' } }
    },
    onValueChange: {
      description:
        'Called with the `value` of the step when the user chooses it. Passing it turns the complete steps into buttons (and the steps to do too, with `linear={false}`); without it nothing is a button and the stepper is read only, even with `value` or `defaultValue`. It never runs for the current step, nor for a disabled one. A controlled stepper (with `value`) stays where it is until the app changes `value`.',
      control: false,
      table: { type: { summary: '(value: string) => void' } }
    },
    linear: {
      description: 'Whether the user has to go in order. With `true`, only the complete steps can be chosen, to go back. With `false`, the steps to do can be chosen too, so the user can jump ahead. It only matters when `onValueChange` is passed. The current step is never a button.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultLinear) } }
    },
    orientation: {
      description: 'How the steps are laid out: `horizontal` is a row, in which the steps that do not fit make the labels of the others hide (see the NarrowContainer story), and `vertical` stacks them, with the labels and the descriptions always shown.',
      control: 'inline-radio',
      options: orientations,
      table: { defaultValue: { summary: `'${defaultOrientation}'` } }
    },
    size: {
      description: 'Size of the markers and of the texts.',
      control: 'inline-radio',
      options: sizes,
      table: { defaultValue: { summary: `'${defaultSize}'` } }
    },
    ariaLabel: {
      description: 'Name of the navigation, which tells it from the other landmarks of the page. It is required in practice when there is more than one stepper in a page. Without it, the text of `labels.steps` ("Steps", or "Etapas" in Portuguese).',
      control: 'text'
    },
    labels: {
      description:
        'Texts of the stepper, to replace the ones of the language: `steps` (the default name of the navigation), `complete`, `current`, `upcoming` and `error` (the state of each step, written in hidden text), `optional` (the text next to an optional step) and `stepOf(position, total)` (the text "Step 2 of 4" of the narrow layout). English is built into the component, and another language comes from the `experimental.stepper` section of the `locale` of the provider (`ptBR` fills it, and a `locale` of your own can write it in part); without it, English applies unless you give them. See the CustomLabels story.',
      control: false,
      table: { type: { summary: 'Partial<StepperLabels>' } }
    },
    className: {
      description: 'Class of the root (`data-slot="stepper"`). The parts are `stepper-list`, `stepper-step` (with `data-state`, `complete`, `current` or `upcoming`, and `data-error`), `stepper-trigger` (the button, when there is one), `stepper-marker`, `stepper-label`, `stepper-optional`, `stepper-description`, `stepper-connector` and `stepper-summary`.',
      control: 'text'
    },
    style: { control: false },
    ref: {
      description: 'Ref of the root `<nav>` (`data-slot="stepper"`).',
      control: false
    }
  }
} satisfies Meta<typeof Stepper>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Vertical: Story = {
  args: { orientation: 'vertical', steps: describedSteps, value: 'profile' }
}

export const WithDescriptions: Story = {
  args: { steps: describedSteps, value: 'profile' },
  parameters: {
    docs: { description: { story: 'A `description` goes under the label of its step. In the horizontal layout it hides together with the label when the container is narrow.' } }
  }
}

export const WithError: Story = {
  args: { steps: withErrorSteps(checkoutSteps, 'shipping'), value: 'payment' },
  parameters: {
    docs: { description: { story: '`error` marks a step with a problem, in any position: here the shipping step, which is already behind the current one. The marker shows an alert, the label turns red and the hidden text says "with error", so it is not only color. Pass `onValueChange` to let the user go back to fix it.' } }
  }
}

export const WithErrorOnTheCurrentStep: Story = {
  args: { steps: withErrorSteps(checkoutSteps, 'payment'), value: 'payment', orientation: 'vertical' },
  parameters: {
    docs: { description: { story: 'An error on the current step keeps `aria-current="step"` and the position in the summary, and adds the hidden text: "Payment, current, with error".' } }
  }
}

export const WithAnOptionalStep: Story = {
  args: { steps: wizardSteps, value: 'account' },
  parameters: {
    docs: { description: { story: '`optional` writes "(optional)" next to the label, as text, so it is also read by screen readers. The steps are still in order: the stepper does not skip an optional step by itself.' } }
  }
}

export const ReadOnly: Story = {
  args: { steps: describedSteps, value: 'plan' },
  parameters: {
    docs: { description: { story: 'Without `onValueChange` the stepper only shows where the process is: no step is a button and nothing takes the focus, so it adds no Tab stop. This is the default.' } }
  }
}

export const Interactive: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `value` and `onValueChange` the complete steps become buttons that go back to them, in the natural Tab order. The stepper is linear by default: the steps to do are not buttons, and the app moves forward by changing `value` itself, as the buttons of the story do. The current step is never a button.' } }
  },
  render: () => <InteractiveDemo />
}

export const NonLinear: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `linear={false}` the steps to do are buttons too, so the user can go to any step but the current one. A step with `disabled` is left out of the navigation.' } }
  },
  render: () => <NonLinearDemo />
}

export const Disabled: Story = {
  args: { steps: checkoutSteps.map((step) => (step.value === 'cart' ? { ...step, disabled: true } : step)), value: 'payment', onValueChange: () => undefined },
  parameters: {
    docs: { description: { story: 'The cart is complete but cannot be reopened, so it is left out of the navigation: a disabled button, not in the Tab order. In a read only stepper, a disabled step is only exposed with `aria-disabled`.' } }
  }
}

export const NarrowContainer: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The root is a size container, so the layout follows the width of the stepper and not the one of the window. When the steps do not fit, the labels of the steps that are not the current one are hidden (they stay for screen readers), the markers and the label of the current step are kept, and a "Step 2 of 5" text shows up. A step needs `--enchase-stepper-step-min-width` (10rem) with its label, so the threshold grows with the number of steps: five steps need 50rem. Nothing scrolls sideways, even at 320 px, and a word is never broken in the middle. The vertical layout always shows everything. Here, the same five steps in boxes of 320, 640 and 960 px.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {[320, 640, 960].map((width) => (
        <div key={width} style={{ display: 'grid', gap: '0.5rem', inlineSize: width, maxInlineSize: '100%' }}>
          <div style={noteStyle}>{width} px</div>
          <Stepper ariaLabel={`Import in ${width} pixels`} steps={importSteps} value="validate" />
        </div>
      ))}
    </div>
  )
}

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {sizes.map((size) => (
        <Stepper key={size} size={size} ariaLabel={`Size ${size}`} steps={describedSteps} value="profile" />
      ))}
    </div>
  )
}

export const CompleteExample: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The stepper, the content of each step and the Back and Next buttons are the app. The app holds the current step and passes it in `value` (and in `onValueChange`, to let the user go back), moves the focus to the title of the step that opens, and marks a step with `error` when the user tries to go on without the name. The "Plan" step is optional.'
      }
    }
  },
  render: () => <WizardDemo />
}

export const CustomLabels: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'English is built into the component, and another language comes from the `experimental.stepper` section of the `locale` of the provider (`ptBR` fills it). `labels` gives the texts of one stepper: the name of the navigation, the state of each step, the optional mark and the "Step 2 of 4" text. A text that is left out keeps the one of the language.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '2rem', maxInlineSize: '30rem' }}>
      <UIProvider locale={ptBR}>
        <Stepper steps={wizardSteps} value="plan" orientation="vertical" />
      </UIProvider>
      <UIProvider locale={en}>
        <Stepper steps={wizardSteps} value="plan" orientation="vertical" labels={spanishLabels} />
      </UIProvider>
    </div>
  )
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The measures and the colors come from hooks named after the part, the property and the state: `--enchase-stepper-marker-size-md`, `--enchase-stepper-marker-background-current`, `--enchase-stepper-label-color-error`, `--enchase-stepper-connector-background-complete`, and the room that a step needs, `--enchase-stepper-step-min-width`. Here the markers are bigger and the steps need less room, so more labels stay on screen.'
      }
    }
  },
  render: () => (
    <div
      style={
        {
          '--enchase-stepper-marker-size-md': '2.5rem',
          '--enchase-stepper-marker-radius': 'var(--enchase-radius-md)',
          '--enchase-stepper-marker-background-current': 'var(--enchase-color-text-primary)',
          '--enchase-stepper-marker-color-current': 'var(--enchase-color-background)',
          '--enchase-stepper-marker-border-color-current': 'var(--enchase-color-text-primary)',
          '--enchase-stepper-connector-background-complete': 'var(--enchase-color-text-primary)',
          '--enchase-stepper-step-min-width': '7rem'
        } as CSSProperties
      }
    >
      <Stepper ariaLabel="Checkout" steps={checkoutSteps} value="payment" />
    </div>
  )
}
