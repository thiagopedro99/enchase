import { Button, Card, Grid } from 'enchase'
import { asArgType } from '@docs/shared/argTypes.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Components/Card',
  component: Card,
  args: {
    variant: 'default',
    children: 'Card content'
  },
  parameters: {
    docs: {
      description: {
        component: 'A surface that groups content, in the variants `default`, `elevated` and `outlined`. Only the `elevated` one rises when the pointer is over it. With `as`, the root becomes another structure tag, such as an `li` in a list of cards. For a card that is clickable as a whole, use `CardLink` or `CardButton`. The root of the card sets `--enchase-table-cell-background-sticky` to its own background, so the fixed columns of a `Table` inside it are painted with the color of the card.'
      }
    }
  },
  argTypes: {
    as: asArgType,
    variant: {
      description: 'Appearance of the card. Only elevated rises when the pointer is over it.',
      control: 'select',
      options: ['default', 'elevated', 'outlined'],
      table: { defaultValue: { summary: 'default' } }
    },
    padding: {
      description: 'Inner spacing as one fixed CSS value (`0`, `1rem`). It is written in a variable of the card, not as an inline `padding`, so a class of your own still wins over it and a card inside this one does not inherit it. Without it, the default spacing applies. A value that changes with the screen size does not go in this prop: set the hook `--enchase-card-padding` (`--enchase-card-body-padding` for the body of a card with a header) in your CSS, with a media query.',
      control: 'text'
    },
    header: {
      description: 'Title of the card, in a header over the content, with a line under it. With it, or with `headerExtra`, the content goes into a body of its own and the inner spacing (the `padding` prop or `--enchase-card-padding`) goes to the body, so the line of the header crosses the whole card. Without them, the card is the same as always.',
      control: 'text'
    },
    headerExtra: {
      description: 'What goes at the end of the header, such as a link or a button. With only `headerExtra`, the title is empty and the extra stays at the end.',
      control: false
    },
    animation: {
      description: 'false turns the motion off. { tuning: { duration, distance } } sets the lift (seconds and pixels). The lift only runs with a fine pointer and with no preference for reduced motion.',
      control: 'object',
      table: { type: { summary: 'false | { recipe, tuning }' }, defaultValue: { summary: 'lift' } }
    },
    className: {
      description: 'Class of the card (data-slot="card"). You can also style it by data-variant and data-motion.',
      control: 'text'
    },
    children: { control: 'text' },
    style: { control: false },
    ref: {
      description: 'Ref of the root element, which is the `as` tag (a `<div>` by default), also with a `header`.',
      control: false
    }
  }
} satisfies Meta<typeof Card>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithHeader: Story = {
  args: { header: 'Invoice 2026-118', headerExtra: <Button variant="link" size="sm">Edit</Button>, variant: 'outlined', children: 'Issued on March 3, paid by bank transfer.' }
}

export const Elevated: Story = {
  args: { variant: 'elevated' }
}

export const Outlined: Story = {
  args: { variant: 'outlined' }
}

export const NoLift: Story = {
  args: { variant: 'elevated', animation: false }
}

export const ListOfCards: Story = {
  render: (args) => (
    <Grid as="ul" columns={3} aria-label="Projects">
      {['Component library', 'Metrics dashboard', 'Example store'].map((label) => (
        <Card key={label} {...args} as="li">
          {label}
        </Card>
      ))}
    </Grid>
  ),
  parameters: {
    docs: {
      description: {
        story: 'A real list: the `Grid` is a `ul` and each `Card` is an `li`, with no hand-written `role`. Because the `li` is an item of the grid, it stretches to the height of the row without `block-size: 100%`.'
      }
    }
  }
}
