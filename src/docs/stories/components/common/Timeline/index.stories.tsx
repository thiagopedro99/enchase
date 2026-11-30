import { Button, Card, Icon } from 'enchase'
import { Timeline } from 'enchase/experimental/timeline'
import { activityItems, careerItems, defaultLayout, defaultSize, defaultTitleAs, layouts, orderItems, sizes, titleTags, toneItems } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

const noteStyle = { fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }

const CheckIcon = () => (
  <Icon>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
)

const TruckIcon = () => (
  <Icon>
    <path d="M3 7h11v9H3z" />
    <path d="M14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17" r="1.5" />
    <circle cx="17" cy="17" r="1.5" />
  </Icon>
)

const AlertIcon = () => (
  <Icon>
    <path d="M12 8v5" />
    <path d="M12 16.5v.01" />
  </Icon>
)

const iconItems = [
  { value: 'placed', title: 'Order placed', time: 'Mon, 9:41', tone: 'success' as const, icon: <CheckIcon /> },
  { value: 'shipped', title: 'Shipped', time: 'Tue, 14:20', tone: 'primary' as const, icon: <TruckIcon />, current: true },
  { value: 'delay', title: 'The carrier reported a delay', time: 'Wed, 10:05', tone: 'warning' as const, icon: <AlertIcon />, description: 'The new date is on Friday.' },
  { value: 'delivery', title: 'Delivery', time: 'Expected on Fri' }
]

const contentItems = [
  { value: 'opened', title: 'Pull request opened', time: 'Mon, 9:41', description: 'Add the Timeline component.' },
  {
    value: 'review',
    title: 'Changes requested',
    time: 'Tue, 11:20',
    tone: 'warning' as const,
    description: 'Two comments need an answer.',
    content: (
      <Button size="sm" variant="outline">
        Open the review
      </Button>
    )
  },
  {
    value: 'merged',
    title: 'Merged',
    time: 'Wed, 16:02',
    tone: 'success' as const,
    current: true,
    content: <pre style={{ margin: 0, padding: '0.75rem', fontSize: '0.8125rem', background: 'var(--enchase-color-surface-container)', borderRadius: 'var(--enchase-radius-md)', overflowX: 'auto' }}>git log --oneline -1</pre>
  }
]

const meta = {
  title: 'Components/Timeline',
  component: Timeline,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A vertical list of events in order: the history of an order, a career, the activity of an account. Each item has a title and, optionally, a time, a description, an icon, a tone, a mark for the current event and free content. It is experimental: import it from `enchase/experimental/timeline`, and its props, hooks and `data-slot` names may change in a minor version. It is a presentation component, with no interaction, no state and no animation: it is an `<ol>` with one `<li>` per item, nothing of it takes the focus, and the current item has `aria-current="true"`. The marker (a dot, or your `icon`) and the connector to the next item are decorative (`aria-hidden`), and the tone only changes the color of the marker, so the title, the time and the description always say everything: a tone is never the only way to tell something. The title is a paragraph by default, so the list adds nothing to the structure of the page: pass `titleAs` when the items are headings. With `layout="split"` the time sits in a column before the rail and the text after it, and in a container narrower than 30rem it turns into `stacked` by itself, with a container query and no script. It accepts `ref`, which goes to the `<ol>`, and the attributes of the `<ol>`.'
      }
    }
  },
  args: {
    items: orderItems,
    layout: defaultLayout,
    size: defaultSize,
    titleAs: defaultTitleAs,
    ariaLabel: 'Order history'
  },
  argTypes: {
    items: {
      description:
        'The events, in the order they are drawn. Each one has a `title` (text or elements) and, optionally, a `value` (its key; without it, the position), a `time` (shown with the title, or in the column before the rail with `layout="split"`; a `<time>` element is welcome), a `description` (under the title), an `icon` (it replaces the dot in the marker, and is decorative), a `tone` (`neutral`, the default, `primary`, `success`, `warning`, `error` or `info`: it colors the marker), `current` (the event that is happening now: it gets `aria-current="true"`, a filled marker and a heavier title) and `content` (free content under the description, such as a button or a snippet). A `time`, a `description`, an `icon` or a `content` that is empty (`undefined`, `null`, `false` or `\'\'`; the `0` counts) draws no element. With no item the component draws nothing.',
      control: 'object',
      table: { type: { summary: '{ value?: string; title: ReactNode; description?: ReactNode; time?: ReactNode; icon?: ReactNode; tone?: TimelineTone; current?: boolean; content?: ReactNode }[]' } }
    },
    layout: {
      description: 'Where the time goes: `stacked` puts it under the title, in the same column, and `split` puts it in a column before the rail (the width is `--enchase-timeline-time-width`), with the title, the description and the content after it. A container narrower than 30rem always shows `stacked`. See the NarrowContainer story.',
      control: 'inline-radio',
      options: layouts,
      table: { defaultValue: { summary: `'${defaultLayout}'` } }
    },
    size: {
      description: 'Size of the marker, of the texts and of the space between the items.',
      control: 'inline-radio',
      options: sizes,
      table: { defaultValue: { summary: `'${defaultSize}'` } }
    },
    titleAs: {
      description: 'Tag of the titles. It is a `p` by default, because a list inside a region should not create headings in the structure of the page on its own: choose the level (`h2` to `h6`) that fits where the list sits.',
      control: 'select',
      options: titleTags,
      table: { defaultValue: { summary: `'${defaultTitleAs}'` } }
    },
    ariaLabel: {
      description: 'Name of the list, which a screen reader says when it enters it. Use it when the list has no heading or label of its own near it. There is no default name.',
      control: 'text'
    },
    className: {
      description: 'Class of the root (`data-slot="timeline"`). The parts are `timeline-item` (with `data-tone` and `data-current`), `timeline-marker`, `timeline-connector`, `timeline-time`, `timeline-title`, `timeline-description` and `timeline-content`.',
      control: 'text'
    },
    style: { control: false },
    ref: {
      description: 'Ref of the root `<ol>` (`data-slot="timeline"`).',
      control: false
    }
  }
} satisfies Meta<typeof Timeline>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Split: Story = {
  args: { layout: 'split', items: careerItems, ariaLabel: 'Career' },
  parameters: {
    docs: { description: { story: 'With `layout="split"` the time sits in a column before the rail, aligned with the title, and the rest sits after it. Every marker lines up, even in an item that has no time. In a narrow container it turns into `stacked` by itself.' } }
  }
}

export const Tones: Story = {
  args: { items: toneItems, ariaLabel: 'Tones' },
  parameters: {
    docs: { description: { story: 'The `tone` colors the marker and nothing else: the title, the time and the description stay as they are, and none of them depends on the color to be understood. Say what happened in the text (here, the title), and use the tone as a hint.' } }
  }
}

export const WithIcons: Story = {
  args: { items: iconItems, ariaLabel: 'Shipping' },
  parameters: {
    docs: { description: { story: 'An `icon` replaces the dot in the marker. It is decorative, so it is hidden from assistive technology and the text has to say the same thing. It takes the color of the tone, and the color of the filled marker when the item is the current one. The marker sizes the `svg` inside it.' } }
  }
}

export const CurrentItem: Story = {
  args: { items: orderItems, ariaLabel: 'Order history' },
  parameters: {
    docs: { description: { story: '`current` marks the event that is happening now: the marker is filled, the title is heavier and the item has `aria-current="true"`. The component does not move on its own: pass `current` to the item that is current, and nothing before or after it changes.' } }
  }
}

export const WithFreeContent: Story = {
  args: { items: contentItems, ariaLabel: 'Pull request' },
  parameters: {
    docs: { description: { story: 'The `content` of an item is free: a button, a link, a snippet. It sits under the description, in the text column, and keeps its place in the Tab order. The timeline itself adds no stop.' } }
  }
}

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))' }}>
      {sizes.map((size) => (
        <div key={size} style={{ display: 'grid', gap: '0.75rem' }}>
          <div style={noteStyle}>Size {size}</div>
          <Timeline size={size} ariaLabel={`Size ${size}`} items={orderItems} />
        </div>
      ))}
    </div>
  )
}

export const WithHeadings: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'When each event is a section of the page, `titleAs` draws the titles as headings (`h2` to `h6`) and keeps the look of the paragraph, so the list joins the structure of the page. Here the page has a title and the list is under an `h2`.' } }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <h2 style={{ margin: 0 }}>Releases</h2>
      <Timeline titleAs="h3" ariaLabel="Releases" items={[{ title: '0.31', time: 'Nov 2026', description: 'The Stepper.' }, { title: '0.30', time: 'Oct 2026', description: 'The EmptyState.' }]} />
    </div>
  )
}

export const AccountActivity: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Inside a card, in the small size: the activity of an account, where the tone helps to scan the list and the text says what each event is.' } }
  },
  render: () => (
    <Card header="Account activity" variant="outlined" style={{ maxInlineSize: '28rem' }}>
      <Timeline size="sm" ariaLabel="Account activity" items={activityItems} />
    </Card>
  )
}

export const NarrowContainer: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The root is a size container, so the layout follows the width of the list and not the one of the window. `split` needs 30rem (480 px): in a narrower container the time goes under the title, like in `stacked`, with no script and no scroll sideways, even at 320 px. Here, the same list in boxes of 320, 479 and 640 px.'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {[320, 479, 640].map((width) => (
        <div key={width} style={{ display: 'grid', gap: '0.5rem', inlineSize: width, maxInlineSize: '100%' }}>
          <div style={noteStyle}>{width} px</div>
          <Timeline layout="split" ariaLabel={`Career in ${width} pixels`} items={careerItems.slice(0, 3)} />
        </div>
      ))}
    </div>
  )
}

export const RightToLeft: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `dir="rtl"` the marker, the rail and the time column go to the other side with no change of props: the layout only uses logical properties.' } }
  },
  render: () => (
    <div dir="rtl" style={{ maxInlineSize: '40rem' }}>
      <Timeline layout="split" ariaLabel="Order history" items={orderItems} />
    </div>
  )
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The measures and the colors come from hooks named after the part and the property: `--enchase-timeline-marker-size-md`, `--enchase-timeline-marker-color-<tone>`, `--enchase-timeline-marker-color-<tone>-current`, `--enchase-timeline-connector-background`, `--enchase-timeline-title-font-size-md`, `--enchase-timeline-item-gap-md` and `--enchase-timeline-time-width`. Here the markers are bigger and square, the rail has a stronger color and the items are further apart.'
      }
    }
  },
  render: () => (
    <div
      style={
        {
          '--enchase-timeline-marker-size-md': '2rem',
          '--enchase-timeline-marker-radius': 'var(--enchase-radius-md)',
          '--enchase-timeline-marker-color-primary': 'var(--enchase-color-text-primary)',
          '--enchase-timeline-marker-color-primary-current': 'var(--enchase-color-background)',
          '--enchase-timeline-connector-background': 'var(--enchase-color-text-secondary)',
          '--enchase-timeline-item-gap-md': 'var(--enchase-space-xl)',
          '--enchase-timeline-title-font-size-md': 'var(--enchase-font-size-lg)'
        } as CSSProperties
      }
    >
      <Timeline ariaLabel="Order history" items={orderItems.map((item) => ({ ...item, tone: 'primary' as const }))} />
    </div>
  )
}
