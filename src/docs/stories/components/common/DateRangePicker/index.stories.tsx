import { useState } from 'react'
import { Button, Flex, UIProvider } from 'enchase'
import { fieldVariants, labelPlacements, requiredArgType, requiredStoryDescription, variantArgType, variantLabels, variantsStoryDescription } from '@docs/shared/fields.ts'
import { en, ptBR } from 'enchase/locales'
import { DateRangePicker } from 'enchase/experimental/date-range-picker'
import { containerArgType } from '@docs/shared/argTypes.ts'
import { defaultFullWidth, defaultOpen, isWeekend, maxDate, minDate, spanishLabels, thisWeek, tripRange } from './defaultData.ts'

import type { DateRange } from 'enchase/experimental/date-range-picker'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

const noteStyle = { fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }

const empty: DateRange = { start: null, end: null }

const describeRange = (range: DateRange) => (range.start === null ? 'none' : range.end === null ? `${range.start}, waiting for the end` : `${range.start} to ${range.end}`)

const ControlledDemo = () => {
  const [value, setValue] = useState<DateRange>(tripRange)

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <DateRangePicker label="Trip" value={value} onValueChange={setValue} />
      <div style={noteStyle}>Chosen range: {describeRange(value)}</div>
      <Flex gap="0.5rem" wrap>
        <Button variant="outline" size="sm" onClick={() => setValue(thisWeek)}>
          Set the week
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setValue(empty)}>
          Clear
        </Button>
      </Flex>
    </div>
  )
}

const FormDemo = () => {
  const [submitted, setSubmitted] = useState<string | null>(null)

  return (
    <form
      style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}
      onSubmit={(event) => {
        event.preventDefault()

        const data = new FormData(event.currentTarget)

        setSubmitted(JSON.stringify({ from: data.get('from'), to: data.get('to') }))
      }}
    >
      <DateRangePicker label="Trip" startName="from" endName="to" defaultValue={tripRange} required />
      <Flex gap="0.5rem" wrap>
        <Button type="submit">Submit</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </Flex>
      <div style={noteStyle}>{submitted === null ? 'Submit to see what the form sends' : `The form sent ${submitted}`}</div>
    </form>
  )
}

const LanguagesDemo = () => {
  const [name, setName] = useState('en')
  const locales = { en, ptBR, de: { ...en, locale: 'de' }, ar: { ...en, locale: 'ar', dir: 'rtl' as const } }
  const locale = locales[name as keyof typeof locales]

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <Flex gap="0.5rem" wrap>
        {Object.keys(locales).map((key) => (
          <Button key={key} variant={key === name ? 'primary' : 'outline'} size="sm" onClick={() => setName(key)}>
            {key}
          </Button>
        ))}
      </Flex>
      <div dir={locale.dir}>
        <UIProvider key={name} locale={locale}>
          <DateRangePicker label="Trip" defaultValue={tripRange} />
        </UIProvider>
      </div>
      <div style={noteStyle}>The language of the provider decides the order and the separators of the text, the names in the calendar, the first day of the week, the direction and the texts of the field. Only English and pt-BR come with texts, in the `experimental.dateRangePicker` section of the locale: for another language, write that section in your own locale or give the `labels` prop, as the CustomLabels story does.</div>
    </div>
  )
}

const meta = {
  title: 'Components/DateRangePicker',
  component: DateRangePicker,
  args: {
    label: 'Period',
    fullWidth: defaultFullWidth,
    defaultOpen,
    disabled: false
  },
  parameters: {
    docs: {
      description: {
        component:
          'EXPERIMENTAL: it lives in `enchase/experimental/date-range-picker`, and its props, its CSS hooks and its keyboard behavior may change in a minor version. A field for a period, from one date to another, with a single calendar: the filter that most admin screens need. The value is `{ start, end }`, each one a string in the local ISO form `YYYY-MM-DD`, as in the `DatePicker`, or `null`. The range is always in order, with `start` on the same day as `end` or before it, and a range of one day is valid. A click in the calendar follows one rule: with no date, or with both dates already chosen, the new date starts a range (`start` is the date and `end` is `null`); with only the start chosen, a date on the same day or later closes the range, and an earlier one becomes the new start. Typing goes by field: the first input changes the start and keeps the end, unless the new start is after the end, which starts the range again; the second input changes the end and keeps the start, unless there is no start (the date becomes the start) or the new end is before the start, which starts the range again. A range that crosses days that are disabled is allowed: a disabled day can be neither the start nor the end, but it stays inside the range, marked as selected and still disabled. The field is a group named by the `label`, with two text inputs, named `Start date` and `End date` (or `Data inicial` and `Data final` in pt-BR, or the texts of the `labels` prop), and a button that opens the calendar in a dialog. Each input reads its text as the `DatePicker` does, when the user leaves it or presses Enter, and emptying the second input clears the end while emptying the first clears the whole range. The calendar is the one of the `DatePicker` (one month, with the same arrow keys, Home, End, Page Up, Page Down, Enter, Space and Esc): the days of the range have `aria-selected="true"` and `data-range` with `start`, `middle`, `end` or `single` (a lone start is `start`), and while only the start is chosen, the pointer or the focus on a later day draws a preview of the range, with `data-range-preview`, which is visual only. The calendar closes when the range is completed, the focus goes back to the button, and a live region says the whole range. `startName` and `endName` send the two dates in a form, and the field goes back to its default range when the form is reset. It accepts `ref`, which goes to the first input, and `endRef`, which goes to the second.'
      }
    }
  },
  argTypes: {
    value: {
      description: 'Range of the field when it is controlled: `{ start, end }`, each one `YYYY-MM-DD` or `null`. It also requires onValueChange. A range that is out of order is read in order, and a lone end is read as the start. See the Controlled story.',
      control: false,
      table: { type: { summary: '{ start: string | null; end: string | null }' } }
    },
    defaultValue: {
      description: 'Range at the start, for use without external control. Without it, the field starts empty.',
      control: false,
      table: { type: { summary: '{ start: string | null; end: string | null }' } }
    },
    onValueChange: {
      description: 'Called with the new range each time it changes: when the user chooses a day (also the first one, with `end` as `null`), when a typed text is confirmed, when a field is emptied (emptying the first one empties the range) and when the form is reset. It is not called for text that is not a date, for a date that is ruled out, nor for the date the field already has.',
      control: false,
      table: { type: { summary: '(range: { start: string | null; end: string | null }) => void' } }
    },
    min: {
      description: 'Earliest date that can be chosen or typed, as `YYYY-MM-DD`. The days before it are disabled in the calendar and its previous-month button stops at it. See the MinAndMax story.',
      control: 'text'
    },
    max: {
      description: 'Latest date that can be chosen or typed, as `YYYY-MM-DD`. The days after it are disabled in the calendar and its next-month button stops at it.',
      control: 'text'
    },
    isDateDisabled: {
      description: 'Rules out dates one by one: it receives each date as `YYYY-MM-DD` and returns `true` for the ones that cannot be chosen or typed. A disabled day stays in the calendar, with `aria-disabled`, and can be reached with the keyboard but not chosen; a range may still cross it. See the DisabledDays story.',
      control: false,
      table: { type: { summary: '(date: string) => boolean' } }
    },
    firstDayOfWeek: {
      description: 'First column of the calendar, from 0 (Sunday) to 6 (Saturday). Without it, the language of the provider, or the `locale` of the field, decides. A number that is not a day of the week is ignored.',
      control: { type: 'number', min: 0, max: 6 },
      table: { type: { summary: 'number' } }
    },
    locale: {
      description: 'BCP 47 tag, such as `en-GB`, `en-CA` or `de`, that gives this field a language of its own for the dates: the order, the separators and the digits of the text, the names of the months and of the weekdays and the first day of the week. Without it, the `locale` of the `UIProvider` applies, and an empty string counts as without it. `firstDayOfWeek` still wins when it is passed. The texts of the field (the names of the inputs, the name of the dialog, the announcement) and the direction still come from the provider and from `labels`.',
      control: 'text',
      table: { type: { summary: 'string' } }
    },
    label: {
      description: 'Label of the group, drawn as the label of a field and read as its name. Without it, give `ariaLabel`.',
      control: 'text'
    },
    ariaLabel: {
      description: 'Name of the group when there is no visible `label`. It is ignored when the `label` is there.',
      control: 'text'
    },
    labelPlacement: {
      description: 'Where the label sits: floating (inside the field, moves up to the outline when either input has the focus or a date), stacked (above the control, with no notch in the outline) or start (before the control, on the same line: the column of the label is as wide as `--enchase-input-label-width`, 7.5rem by default, and the error and the helper text go under the control). Without the prop, the style of the theme (createTheme) applies: floating in the default style and stacked in shadcn. With a variant other than outlined, a floating label is drawn above the field.',
      control: 'inline-radio',
      options: ['floating', 'stacked', 'start'],
      table: { defaultValue: { summary: "'floating'" } }
    },
    variant: variantArgType,
    required: requiredArgType,
    helperText: {
      description: 'Helper text. It is tied to both inputs by aria-describedby and disappears when there is an error.',
      control: 'text'
    },
    error: {
      description: 'Error message. Marks both inputs as invalid (aria-invalid) and is announced as an alert.',
      control: 'text'
    },
    fullWidth: {
      description: 'Takes up the full available width. Without it, the field is as wide as `--enchase-date-range-picker-min-width` (one and a half times `--enchase-input-min-width`, 300px by default) and never wider than its container.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultFullWidth) } }
    },
    open: {
      description: 'Opens and closes the calendar, when you control it. Use it together with onOpenChange.',
      control: false
    },
    defaultOpen: {
      description: 'Whether the calendar starts open, when you do not control it. An open calendar does not take the focus on the first render, so it does not steal it from the page.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultOpen) } }
    },
    onOpenChange: {
      description: 'Called with the new state whenever the calendar opens or closes: the button, Esc, the end of the range, Enter in an input or a click outside.',
      control: false
    },
    startName: {
      description: 'Name the form sends the start date under. A hidden input holds the `YYYY-MM-DD` text, or an empty text when there is no start, and the visible inputs have no name, because the text typed is written in the language of the provider. See the InAForm story.',
      control: 'text'
    },
    endName: {
      description: 'Name the form sends the end date under, as `startName` does for the start. A start with no end sends an empty text.',
      control: 'text'
    },
    form: {
      description: 'Id of the form that the hidden inputs belong to and that resets the field, for a field outside the form element.',
      control: 'text'
    },
    disabled: {
      description: 'Disables both inputs and the button, closes the calendar and leaves the hidden inputs out of the form.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    readOnly: {
      description: 'Shows the range and keeps it from being changed: the button is disabled and the calendar does not open. The inputs stay in the tab order.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    },
    container: containerArgType,
    animation: {
      description: 'Animation of the calendar when it opens and closes. false turns it off; { tuning: { duration } } sets the duration in seconds.',
      control: false,
      table: { type: { summary: 'false | { recipe, tuning }' }, defaultValue: { summary: 'pop' } }
    },
    id: {
      description: 'Id of the group (data-slot="date-range-picker"). The ids of the inputs (`-start` and `-end`), of the label, of the error and of the helper text are built from it. Without it, the field makes one.',
      control: 'text'
    },
    labels: {
      description: 'Texts of the field, to replace the ones of the language: `startDate` and `endDate` (the names of the inputs), `chooseRange` (the name of the dialog) and `rangeSelected(start, end)` (the announcement, which receives the two dates written in full). English is built into the component, and another language comes from the `experimental.dateRangePicker` section of the `locale` of the provider (`ptBR` fills it, and a `locale` of your own can write it in part); without it, English applies unless you give them. The name of the button and of the buttons of the calendar come from the labels of the provider (`openCalendar`, `previousMonth` and `nextMonth`). See the CustomLabels story.',
      control: false,
      table: { type: { summary: 'Partial<DateRangePickerLabels>' } }
    },
    wrapperClassName: {
      description: 'Class of the root (data-slot="date-range-picker").',
      control: 'text'
    },
    wrapperStyle: {
      description: 'Style of the root (data-slot="date-range-picker").',
      control: false
    },
    popupClassName: {
      description: 'Class of the dialog that holds the calendar (data-slot="popover-content"), which renders in a portal and not inside the root.',
      control: 'text'
    },
    popupStyle: {
      description: 'Style of the dialog, merged with the library style (yours wins).',
      control: false
    },
    ref: {
      description: 'Ref of the first input, the start date (data-slot="date-range-picker-input").',
      control: false,
      table: { type: { summary: 'Ref<HTMLInputElement>' } }
    },
    endRef: {
      description: 'Ref of the second input, the end date.',
      control: false,
      table: { type: { summary: 'Ref<HTMLInputElement>' } }
    }
  }
} satisfies Meta<typeof DateRangePicker>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {
  args: { helperText: 'Type the dates or open the calendar' }
}

export const WithDefaultValue: Story = {
  args: { defaultValue: tripRange, helperText: 'Type the dates or open the calendar' }
}

export const Controlled: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `value` and `onValueChange` the app holds the range: the field shows whatever the app passes, and a choice only changes it when the app says so. The callback also runs for the first day of a range, with `end` as `null`.' } }
  },
  render: () => <ControlledDemo />
}

export const MinAndMax: Story = {
  args: { label: 'Appointment', defaultValue: { start: '2026-10-12', end: '2026-10-14' }, min: minDate, max: maxDate, helperText: 'Between October 5 and October 25' },
  parameters: {
    docs: { description: { story: 'The days outside `min` and `max` are disabled in the calendar, the buttons that change the month stop when the whole month is out of range, and a date typed outside the range is put back.' } }
  }
}

export const DisabledDays: Story = {
  args: { label: 'Delivery', isDateDisabled: isWeekend, defaultValue: { start: '2026-10-14', end: '2026-10-20' }, helperText: 'Weekends are not available' },
  parameters: {
    docs: { description: { story: '`isDateDisabled` rules out any date, here the weekends. A disabled day cannot be the start or the end of the range, but a range may cross it: the weekend inside this range stays disabled and is drawn as part of the range.' } }
  }
}

export const MondayFirst: Story = {
  args: { firstDayOfWeek: 1, defaultValue: tripRange, defaultOpen: true },
  parameters: {
    docs: { description: { story: '`firstDayOfWeek` sets the first column. Home and End follow it, going to the first and to the last day of that week.' } }
  }
}

export const OpenWithAStart: Story = {
  args: { defaultValue: { start: '2026-10-12', end: null }, defaultOpen: true },
  parameters: {
    docs: { description: { story: 'With only the start chosen, the pointer or the focus on a later day draws a preview of the range, up to that day. Click or press Enter on a day on the same day as the start or after it to close the range, and the calendar closes. A day before the start becomes the new start.' } }
  }
}

export const InAForm: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `startName` and `endName`, the form sends the two dates as `YYYY-MM-DD`, whatever the language of the field, or an empty text for a date that is missing. `required` asks for both dates. Resetting the form puts the default range back.' } }
  },
  render: () => <FormDemo />
}

export const NarrowWidth: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'The two inputs share one outline and shrink together, so the field fits a container of 320px with no horizontal scroll, and one that is narrower than its minimum width shrinks with it instead of overflowing.' } }
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem', inlineSize: '20rem', maxInlineSize: '100%' }}>
      <DateRangePicker {...args} defaultValue={tripRange} fullWidth />
      <div style={{ inlineSize: '12.5rem' }}>
        <DateRangePicker {...args} label="Even narrower" defaultValue={tripRange} fullWidth />
      </div>
    </div>
  )
}

export const WithHelperText: Story = {
  args: { helperText: 'Pick the first and the last day' }
}

export const WithError: Story = {
  args: { error: 'Choose a period', required: true }
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: tripRange }
}

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: tripRange }
}

export const LabelAbove: Story = {
  args: { labelPlacement: 'stacked' }
}

export const LabelStart: Story = {
  args: { labelPlacement: 'start' }
}

export const WithoutMotion: Story = {
  args: { animation: false }
}

export const Variants: Story = {
  parameters: { controls: { disable: true }, docs: { description: { story: variantsStoryDescription } } },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {fieldVariants.map((variant) => (
        <DateRangePicker key={variant} {...args} variant={variant} label={variantLabels[variant]} defaultValue={tripRange} />
      ))}
    </div>
  )
}

export const Required: Story = {
  parameters: { controls: { disable: true }, docs: { description: { story: requiredStoryDescription } } },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {labelPlacements.map((labelPlacement) => (
        <DateRangePicker key={labelPlacement} {...args} required labelPlacement={labelPlacement} label={`Label ${labelPlacement}`} />
      ))}
    </div>
  )
}

export const Languages: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'The language of the `UIProvider` decides how the dates are written and read, the names in the calendar, the first day of the week, the direction and the texts of the field: with `dir: "rtl"` the field and the calendar mirror.' } }
  },
  render: () => <LanguagesDemo />
}

export const CustomLabels: Story = {
  args: { label: 'Periodo', defaultValue: tripRange },
  parameters: {
    docs: { description: { story: 'The `labels` prop replaces the texts of the field for a language that does not come with the component: the names of the inputs, the name of the dialog and the announcement of the range.' } }
  },
  render: (args) => <DateRangePicker {...args} labels={spanishLabels} />
}

const HooksDemo = () => {
  const [host, setHost] = useState<HTMLElement | null>(null)

  return (
    <div
      ref={setHost}
      style={
        {
          minBlockSize: '28rem',
          '--enchase-date-range-picker-calendar-background-range': 'var(--enchase-color-success-container)',
          '--enchase-date-range-picker-calendar-color-range': 'var(--enchase-color-on-success-container)',
          '--enchase-date-range-picker-calendar-opacity-preview': '0.8',
          '--enchase-date-range-picker-control-radius': '1.5rem'
        } as CSSProperties
      }
    >
      <DateRangePicker label="Period" defaultOpen container={host} defaultValue={tripRange} />
    </div>
  )
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The band behind the days of the range takes `--enchase-date-range-picker-calendar-background-range` and the text of its middle days `--enchase-date-range-picker-calendar-color-range`; the preview takes `--enchase-date-range-picker-calendar-background-preview` (the band color when it is not set), `-opacity-preview` and `-border-color-preview`. The first and the last day are filled like a selected day of the `DatePicker`, so they follow its `--enchase-date-picker-calendar-day-*` hooks, which also set the size of the days. The field follows the hooks of the `DatePicker` and of the `Input` when its own are not set. The calendar opens in a portal, so the hooks reach it through the `container` prop: here the wrapper that holds them is the container.'
      }
    }
  },
  render: () => <HooksDemo />
}
