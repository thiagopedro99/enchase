import { useState } from 'react'
import { Button, ButtonLink, Card, Icon, Input } from 'enchase'
import { EmptyState } from 'enchase/experimental/empty-state'
import { aligns, defaultAlign, defaultDescription, defaultSize, defaultTitle, defaultTitleAs, matching, sizes, titleTags } from './defaultData.ts'

import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'

const InboxIcon = () => (
  <Icon size={24}>
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </Icon>
)

const SearchIcon = () => (
  <Icon size={24}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
)

const FilterDemo = () => {
  const [query, setQuery] = useState('kiwi')
  const results = matching(query)

  return (
    <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '28rem' }}>
      <Input label="Search fruit" value={query} onChange={(event) => setQuery(event.target.value)} fullWidth />

      {results.length > 0 ? (
        <ul style={{ margin: 0, paddingInlineStart: '1.25rem' }}>
          {results.map((fruit) => (
            <li key={fruit}>{fruit}</li>
          ))}
        </ul>
      ) : (
        <EmptyState
          role="status"
          icon={<SearchIcon />}
          title={`No fruit matches "${query.trim()}"`}
          description="Check the spelling or try a shorter word."
          actions={
            <Button variant="outline" onClick={() => setQuery('')}>
              Clear the search
            </Button>
          }
        />
      )}
    </div>
  )
}

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A block for "there is nothing here": an empty list, a search with no results, a column with no cards. It has a title and, optionally, an icon, a description and actions. It is experimental: import it from `enchase/experimental/empty-state`, and its props, hooks and `data-slot` names may change in a minor version. It has no role of its own and its title is a paragraph, so it adds nothing to the structure of the page: pass `titleAs` when the block needs a heading, and `role="status"` when it shows up as the answer to something the user did, such as a filter that found nothing. It is a `<div>` and accepts the attributes of the `<div>`.'
      }
    }
  },
  args: {
    title: defaultTitle,
    description: defaultDescription,
    size: defaultSize,
    align: defaultAlign,
    titleAs: defaultTitleAs
  },
  argTypes: {
    title: {
      description: 'What is missing, in a few words. It is the only required part, so the block is never a lone icon. It accepts text and other elements.',
      control: 'text'
    },
    description: {
      description: 'A sentence that says why it is empty or what to do next, under the title. It accepts text and other elements, such as a link. It stops at a reading width, `--enchase-empty-state-description-max-width`. Without it, no element is drawn.',
      control: 'text'
    },
    icon: {
      description: 'An illustration above the title, in a box that grows with `size`. The box is decorative (`aria-hidden="true"`), so the title and the description have to say everything. Without it, no element is drawn.',
      control: false
    },
    actions: {
      description: 'Buttons or links under the text, in a row that wraps onto another line when they do not fit. Without it, no element is drawn.',
      control: false
    },
    size: {
      description: 'Size of the block: it sets the box of the icon, the spacing and the font sizes of the title and of the description.',
      control: 'inline-radio',
      options: sizes,
      table: { defaultValue: { summary: `'${defaultSize}'` } }
    },
    align: {
      description: 'Where the content sits: `center`, or `start`, which follows the reading direction and mirrors in `dir="rtl"`.',
      control: 'inline-radio',
      options: aligns,
      table: { defaultValue: { summary: `'${defaultAlign}'` } }
    },
    titleAs: {
      description: 'Tag of the title. It is a `p` by default, because an empty state inside a region should not create a heading in the structure of the page on its own: choose the level (`h2` to `h6`) that fits where the block sits.',
      control: 'select',
      options: titleTags,
      table: { defaultValue: { summary: `'${defaultTitleAs}'` } }
    },
    role: {
      description: 'There is no role by default. When the block appears as the answer to an action of the user, such as a filter that found nothing, pass `role="status"`, so that screen readers announce it politely. Without an action, such as an empty list on a page that has just loaded, leave it out.',
      control: 'text'
    },
    className: {
      description: 'Class of the root (`data-slot="empty-state"`). The parts are `empty-state-icon`, `empty-state-title`, `empty-state-description` and `empty-state-actions`.',
      control: 'text'
    },
    style: { control: false },
    ref: {
      description: 'Ref of the root `<div>` (`data-slot="empty-state"`).',
      control: false
    }
  }
} satisfies Meta<typeof EmptyState>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithIcon: Story = {
  args: { icon: <InboxIcon /> }
}

export const WithActions: Story = {
  args: {
    icon: <InboxIcon />,
    actions: (
      <>
        <Button>Create a card</Button>
        <ButtonLink href="#help" variant="outline">
          Learn more
        </ButtonLink>
      </>
    )
  }
}

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {sizes.map((size) => (
        <EmptyState key={size} size={size} icon={<InboxIcon />} title={`Size ${size}`} description={defaultDescription} actions={<Button size={size}>Create a card</Button>} />
      ))}
    </div>
  )
}

export const AlignedToStart: Story = {
  args: { align: 'start', icon: <InboxIcon />, actions: <Button>Create a card</Button> },
  parameters: {
    docs: { description: { story: 'With `align="start"` the content follows the reading direction, so it sits on the right in a `dir="rtl"` page without any other change.' } }
  }
}

export const InsideACard: Story = {
  parameters: { controls: { disable: true }, docs: { description: { story: 'In a panel with a title of its own, use the `sm` size and the next heading level, `h3`, so the block continues the structure of the page.' } } },
  render: () => (
    <Card header="Tasks" variant="outlined" style={{ maxInlineSize: '28rem' }}>
      <EmptyState size="sm" titleAs="h3" icon={<InboxIcon />} title="No tasks yet" description="Tasks you assign to yourself show up here." actions={<Button size="sm">New task</Button>} />
    </Card>
  )
}

export const StatusAfterAFilter: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The search starts with a word that matches nothing: edit it to see the block go away and come back. Because it appears in answer to what the user typed, it carries `role="status"`, a polite live region. Some screen readers announce a live region more reliably when it was already in the page before its text changed; if that matters for your list, keep the element mounted (an `EmptyState` that stays in the page, with the text that changes) instead of inserting a new one.'
      }
    }
  },
  render: () => <FilterDemo />
}

export const LongText: Story = {
  parameters: { controls: { disable: true }, docs: { description: { story: 'Long words break instead of overflowing, and the description stops at a reading width. Here the box is 20 rem wide.' } } },
  render: () => (
    <div style={{ maxInlineSize: '20rem' }}>
      <EmptyState
        icon={<InboxIcon />}
        title="Nothing matches supercalifragilisticexpialidocioussupercalifragilisticexpialidocious"
        description="Check the spelling, remove a filter or try a shorter word. The list shows everything again as soon as the search is empty."
        actions={
          <>
            <Button>Clear all the filters</Button>
            <Button variant="outline">Create a card</Button>
          </>
        }
      />
    </div>
  )
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The measures come from hooks named after the part and the property, with a suffix for the size: `--enchase-empty-state-icon-size-md`, `--enchase-empty-state-title-font-size-md`, `--enchase-empty-state-gap`, `--enchase-empty-state-description-color`, `--enchase-empty-state-description-max-width`. Here the icon box is larger and rounder, and the description is narrower.'
      }
    }
  },
  render: () => (
    <div
      style={
        {
          '--enchase-empty-state-icon-size-md': '5rem',
          '--enchase-empty-state-icon-radius': 'var(--enchase-radius-2xl)',
          '--enchase-empty-state-icon-background': 'var(--enchase-color-primary-container)',
          '--enchase-empty-state-icon-color': 'var(--enchase-color-on-primary-container)',
          '--enchase-empty-state-description-max-width': '18rem'
        } as CSSProperties
      }
    >
      <EmptyState icon={<InboxIcon />} title={defaultTitle} description={defaultDescription} actions={<Button>Create a card</Button>} />
    </div>
  )
}
