import { Button, VisuallyHidden } from 'enchase'
import { defaultTag } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Components/VisuallyHidden',
  component: VisuallyHidden,
  args: { children: 'Text for screen readers only', as: defaultTag },
  argTypes: {
    as: {
      description: 'Tag of the element: `span` or `div`. Use `div` for block content, such as a table or a list, which a `span` cannot hold.',
      control: 'inline-radio',
      options: ['span', 'div'],
      table: { defaultValue: { summary: `'${defaultTag}'` } }
    },
    className: { description: 'Class of the element (data-slot="visually-hidden").', control: 'text' },
    style: { control: false },
    ref: {
      description: 'Ref of the root element, which is the `as` tag (a `<span>` by default).',
      control: false
    }
  },
  parameters: {
    docs: {
      description: {
        component: 'Hides the text from the screen but keeps it in the accessibility tree. Use it to name controls that only have an icon.'
      }
    }
  }
} satisfies Meta<typeof VisuallyHidden>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const NamedIconButton: Story = {
  render: () => (
    <Button variant="outline">
      <span aria-hidden="true">+</span>
      <VisuallyHidden>Add item</VisuallyHidden>
    </Button>
  )
}

export const AsDiv: Story = {
  render: () => (
    <figure style={{ margin: 0 }}>
      <div aria-hidden="true" style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', blockSize: '5rem' }}>
        {[60, 70, 80].map((height) => (
          <div key={height} style={{ inlineSize: '2rem', blockSize: `${height}%`, background: 'var(--enchase-color-primary)', borderRadius: 'var(--enchase-radius-sm)' }} />
        ))}
      </div>

      <VisuallyHidden as="div">
        <table>
          <caption>Visits by month</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Visits</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">January</th>
              <td>120</td>
            </tr>
            <tr>
              <th scope="row">February</th>
              <td>140</td>
            </tr>
            <tr>
              <th scope="row">March</th>
              <td>160</td>
            </tr>
          </tbody>
        </table>
      </VisuallyHidden>
    </figure>
  ),
  parameters: { docs: { description: { story: 'The text alternative of a drawing that only sighted people can read. The bars are hidden from assistive technology and the table beside them is hidden from the screen, so a screen reader finds a table with its rows and cells. It needs `as="div"`, because a table cannot go inside a `<span>`.' } } }
}
