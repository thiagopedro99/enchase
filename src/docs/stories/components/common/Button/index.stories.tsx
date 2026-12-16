import { Button } from 'enchase'
import { PlusIcon } from 'enchase/icons'
import { defaultDisabled, defaultFullWidth, defaultIconOnly, defaultRecipe, defaultSize, defaultVariant, motionLabels, toAnimation } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ButtonStoryArgs } from './types.ts'
import type { CSSProperties } from 'react'

const meta = {
  title: 'Components/Button',
  component: Button,
  args: {
    children: 'Send',
    variant: defaultVariant,
    size: defaultSize,
    fullWidth: defaultFullWidth,
    iconOnly: defaultIconOnly,
    disabled: defaultDisabled,
    motionRecipe: 'default'
  },
  parameters: {
    docs: {
      description: {
        component: 'A button with seven variants and three sizes, and press feedback made with CSS only. It is a real `<button>` and accepts its attributes. There is no `leftIcon` or `startIcon` prop: put the icon in as a child, before or after the text, and the button spaces it from the text by `--enchase-button-gap`, on the side that the direction of the text gives it. The icons of `enchase/icons` are hidden from assistive technology unless they have a `title`, so the text still names the button; for an icon alone, use `iconOnly` with an `aria-label`.'
      }
    }
  },
  argTypes: {
    variant: {
      description: 'Visual style of the button. `danger` is for an action that deletes something or cannot be undone: it is filled with the `error` color of the theme, `--enchase-color-error`, with the text in `--enchase-color-on-error`. No `--enchase-color-danger` exists; the `danger` in the hooks of the button, such as `--enchase-button-background-danger`, names this variant only. `dashed` is the outline button with a dashed border, and `link` reads as a link, with no fill and no border.',
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger', 'dashed', 'link'],
      table: { defaultValue: { summary: defaultVariant } }
    },
    size: {
      description: 'Size of the button.',
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      table: { defaultValue: { summary: defaultSize } }
    },
    fullWidth: {
      description: 'Takes up the full available width.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultFullWidth) } }
    },
    iconOnly: {
      description: 'Makes the button a square for a single icon: as wide as it is tall in every size, with the same padding on the four sides and the icon in the middle. There is no text to name it, so pass `aria-label`; without it a screen reader announces an empty button.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultIconOnly) } }
    },
    loading: {
      description:
        'Shows that the action is running: a spinner takes the place of the content, which keeps its room, so the button does not change size. The button is aria-busy and aria-disabled, keeps the focus and its name, and ignores the click and the submit of its form until it stops loading.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    loadingText: {
      description: 'Text shown next to the spinner while loading, in place of the content. With it, the button takes the size of this text.',
      control: 'text'
    },
    disabled: {
      description: 'Disables the button and blocks the click.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultDisabled) } }
    },
    animation: {
      description: 'Motion recipe of the button, made with CSS only. Use false to turn the animation off, or { recipe, tuning } with press (scales on press) or lift (rises on hover); other recipes are ignored. The duration, the scale and the distance become the variables --enchase-button-duration, --enchase-button-scale and --enchase-button-distance. Use the controls of the Motion group to experiment. The root element accepts className and style, and exposes data-slot="button".',
      control: false,
      table: { type: { summary: 'false | { recipe, from, tuning }' }, defaultValue: { summary: defaultRecipe } }
    },
    children: {
      description: 'Content of the button.',
      control: 'text'
    },
    motionRecipe: {
      name: 'Recipe',
      description: 'Motion recipe applied to the button.',
      control: 'select',
      options: Object.keys(motionLabels),
      labels: motionLabels,
      table: { category: 'Motion', defaultValue: { summary: motionLabels.default } }
    },
    motionDuration: {
      name: 'Duration (s)',
      description: 'Duration of the animation in seconds, for press and lift. Empty uses the value of the recipe.',
      control: { type: 'number', min: 0, step: 0.01 },
      if: { arg: 'motionRecipe', neq: 'default' },
      table: { category: 'Motion' }
    },
    motionScale: {
      name: 'Scale',
      description: 'Scale of the button when it is pressed. Empty uses the value of the recipe.',
      control: { type: 'number', min: 0, max: 1, step: 0.01 },
      if: { arg: 'motionRecipe', eq: 'press' },
      table: { category: 'Motion' }
    },
    motionDistance: {
      name: 'Distance (px)',
      description: 'How much the button rises on hover. Empty uses the value of the recipe.',
      control: { type: 'number', min: 0, step: 1 },
      if: { arg: 'motionRecipe', eq: 'lift' },
      table: { category: 'Motion' }
    },
    ref: {
      description: 'Ref of the `<button>`.',
      control: false
    }
  },
  render: ({ motionRecipe, motionDuration, motionScale, motionDistance, ...args }) => (
    <Button {...args} animation={toAnimation({ motionRecipe, motionDuration, motionScale, motionDistance })} />
  )
} satisfies Meta<ButtonStoryArgs>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Danger: Story = {
  args: { variant: 'danger', children: 'Delete project' },
  parameters: {
    docs: {
      description: {
        story: 'Filled with the error color of the theme and the text color made for it, for an action that deletes something or cannot be undone. It has the same hooks by state as the primary variant, and the `confirmVariant` of the `ConfirmModal` accepts it.'
      }
    }
  }
}

export const Dashed: Story = {
  args: { variant: 'dashed', children: 'Add item' },
  parameters: {
    docs: {
      description: {
        story:
          'The outline button with a dashed border, for an action that adds something to the page. It starts from the hooks of the outline variant (background, border color, text color, shadow, and the text color on hover and when disabled) and has a hook of its own for each one, such as `--enchase-button-background-dashed` and `--enchase-button-border-color-dashed`, plus `--enchase-button-border-style-dashed` for the line itself.'
      }
    }
  }
}

export const LinkVariant: Story = {
  args: { variant: 'link', children: 'Learn more' },
  parameters: {
    docs: {
      description: {
        story:
          'A button that reads as a link: no fill, no border, the color of the links of the theme and no state layer. The text is underlined under the pointer, and `--enchase-button-text-decoration-link-hover` takes that away. The colors have their own hooks, `--enchase-button-color-link`, `--enchase-button-color-link-hover` and `--enchase-button-color-link-disabled`, which start from the hooks of the `Link`. It keeps the padding and the height of the other variants, so it lines up in a row of buttons.'
      }
    }
  }
}

export const Loading: Story = {
  args: { loading: true, children: 'Save changes' },
  parameters: { docs: { description: { story: 'The button keeps its size while it loads: the content stays in place, hidden, under the spinner.' } } }
}

export const LoadingWithText: Story = {
  args: { loading: true, loadingText: 'Saving', children: 'Save changes' }
}

export const WithIcon: Story = {
  args: { children: 'Add item', variant: 'outline' },
  render: ({ motionRecipe, motionDuration, motionScale, motionDistance, children, ...args }) => (
    <Button {...args} animation={toAnimation({ motionRecipe, motionDuration, motionScale, motionDistance })}>
      <PlusIcon size={18} />
      {children}
    </Button>
  ),
  parameters: {
    docs: {
      description: {
        story: 'The icon is a child of the button, before the text here, and after it if you write it after. The button puts a gap of `--enchase-button-gap` between the two, in both directions of the text: in RTL the icon written first sits on the right. The icon is hidden from assistive technology, so the button is still named by its text.'
      }
    }
  }
}

export const IconOnly: Story = {
  args: { iconOnly: true, variant: 'ghost', 'aria-label': 'Add item', children: <PlusIcon /> },
  parameters: {
    docs: {
      description: {
        story: 'A square for a single icon, in every size and variant. The icon is decorative and there is no text, so the button needs an `aria-label`.'
      }
    }
  }
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The corner of each size has its own hook, `--enchase-button-radius-sm`, `-md` and `-lg`, which falls back to `--enchase-button-radius` and then to the button role of the theme. The outline variant paints its background with `--enchase-button-background-outline`, transparent by default. The inline padding of the ghost variant has a hook for each size too, `--enchase-button-padding-inline-ghost-sm`, `-md` and `-lg`, which falls back to `--enchase-button-padding-inline-ghost` and then to the medium space of the theme. Here the hooks are set in the `style` of a wrapper: corners of 4, 6 and 8 px, a surface background and ghost buttons with a padding of 0.5, 1 and 1.5 rem.'
      }
    }
  },
  render: () => (
    <div
      style={
        {
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          padding: '1rem',
          backgroundColor: 'var(--enchase-color-surface-container)',
          '--enchase-button-radius-sm': '4px',
          '--enchase-button-radius-md': '6px',
          '--enchase-button-radius-lg': '8px',
          '--enchase-button-background-outline': 'var(--enchase-color-surface)',
          '--enchase-button-padding-inline-ghost-sm': '0.5rem',
          '--enchase-button-padding-inline-ghost-md': '1rem',
          '--enchase-button-padding-inline-ghost-lg': '1.5rem'
        } as CSSProperties
      }
    >
      <Button variant="outline" size="sm">
        Small
      </Button>
      <Button variant="outline" size="md">
        Medium
      </Button>
      <Button variant="outline" size="lg">
        Large
      </Button>
      <Button size="lg">Filled</Button>
      <Button variant="ghost" size="sm">
        Small ghost
      </Button>
      <Button variant="ghost" size="md">
        Medium ghost
      </Button>
      <Button variant="ghost" size="lg">
        Large ghost
      </Button>
    </div>
  )
}
