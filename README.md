<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/thiagopedro99/enchase/main/public/enchase-logo-branco.svg">
    <img src="https://raw.githubusercontent.com/thiagopedro99/enchase/main/public/enchase-logo.svg" alt="Enchase" width="360">
  </picture>
</p>

<p align="center"><b>English</b> · <a href="https://github.com/thiagopedro99/enchase/blob/main/README.pt-BR.md">Português</a></p>

# Enchase

Accessible React components, by contract: a theme with validated contrast, CSS first, its own motion, SSR and RTL, and no runtime dependency besides React.

<p align="center">
  <img src="https://raw.githubusercontent.com/thiagopedro99/enchase/main/public/preview.png" alt="A sign-in form built with Enchase, in the light theme on the left and in the dark theme on the right" width="900">
</p>

[Storybook](https://enchase-docs.othiagosilva.com.br/) · [Demo](https://enchase.othiagosilva.com.br/) · [API reference](API.md) · [Changelog](CHANGELOG.md)

> Version `0.x`: the API can still change between minor versions, and the changelog says what changed in each release. [VERSIONING.md](VERSIONING.md) has the rules.

## Install

```bash
npm install enchase
```

`react` and `react-dom` (version 19) are peer dependencies. The package is ESM and ships its types.

The versions of React, the browsers and Node that the library supports are in the [support matrix](#support).

## Support

| | Minimum | Tested on |
| --- | --- | --- |
| React and React DOM | 19 | 19 |
| Chrome | 120 | Chromium, the one of Playwright (`npm run test:browser`) |
| Edge | 120 | the same Chromium: Edge is not tested apart |
| Firefox | 129 | Firefox, the one of Playwright (`npm run test:browser:firefox`) |
| Safari | 17.5 | WebKit, the one of Playwright on Linux (`npm run test:browser:webkit`): Safari itself is not tested |
| iOS Safari | 17.5 | the same WebKit: an iPhone is not tested |
| Node | 22 | 22, the version that CI runs |
| Next.js | not declared | 15 (`npm run test:next`), with the App Router and Server Components |
| Vite | not declared | 8 (`npm run test:eject`) |

The minimum of the browsers is the `browserslist` field of `package.json`, which also sets the target of the published CSS, and the minimum of Node is the `engines` field, which the `enchase eject` command and the build follow. Raising a minimum is a breaking change, as [VERSIONING.md](VERSIONING.md) says. The suites run on the latest version of each engine, so the minimum is what the library declares and compiles for, and not a version where every test ran.

The one hard requirement of the browsers is `inert`, which isolates the page behind a modal (Chrome 102, Safari 15.5 and Firefox 112). The rest degrades gracefully in an older browser: without `@starting-style` the entry animation is gone, without `linear()` the spring falls back to the `ease` curve, and without `color-mix()` some state backgrounds (hover and disabled) don't show.

## Quick start

### Next.js (App Router)

```tsx
import { ColorModeProvider, ColorModeScript, GlobalStyles, ToastProvider, UIProvider } from 'enchase'
import 'enchase/styles.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorModeScript />
      </head>
      <body>
        <ColorModeProvider>
          <GlobalStyles />
          <UIProvider>
            <ToastProvider>{children}</ToastProvider>
          </UIProvider>
        </ColorModeProvider>
      </body>
    </html>
  )
}
```

`ColorModeScript` applies the saved or system color mode before the first paint, which is why `<html>` has `suppressHydrationWarning`.

### Vite

```tsx
import { createRoot } from 'react-dom/client'
import { ColorModeProvider, GlobalStyles, ToastProvider, UIProvider } from 'enchase'
import 'enchase/styles.css'

import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <ColorModeProvider>
    <GlobalStyles />
    <UIProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </UIProvider>
  </ColorModeProvider>
)
```

The default font is Figtree: load it in your app (for example with `@fontsource-variable/figtree`) or set another family in the theme.

`GlobalStyles` is optional. It adds a small stylesheet, in `@layer enchase-base`: a reset of `box-sizing`, margin and padding, the theme's font, color and background on `<body>`, the size of the headings, thin scrollbars, the focus ring (with the scroll margin that keeps it in view), the selection color and shortened animations under `prefers-reduced-motion`. Leave it out if your app already has its own base styles: the components style themselves. In that case, give `<body>` the theme's colors (`background-color: var(--enchase-color-background)` and `color: var(--enchase-color-text-primary)`) and set `scrollbar-gutter: stable` on `<html>`, so the page doesn't shift sideways when a modal locks the scroll.

### Your first screen

```tsx
import { Button, Card, Checkbox, Input } from 'enchase'

export const SignIn = () => (
  <Card variant="elevated">
    <Input label="Email" type="email" helperText="We never share your address." fullWidth />
    <Input label="Password" type="password" passwordToggle fullWidth />
    <Checkbox label="Remember me" defaultChecked />
    <Button>Sign in</Button>
  </Card>
)
```

That one is safe in a Server Component. Hooks need a Client Component:

```tsx
'use client'

import { Button, useToast } from 'enchase'

export const SaveButton = () => {
  const { success } = useToast()

  return <Button onClick={() => success('Saved')}>Save</Button>
}
```

Each toast method (`success`, `error`, `warning`, `info` and `addToast`) returns the id of the notification, which `removeToast` takes to close it. The message can be text or nodes. A third argument takes `className` and `style`, an `action` (`{ label, onClick }`, a button that runs `onClick` and closes the notification) and `dismissible: false` (no close button, no close on click or Esc: it only closes after its duration or with `removeToast`). `useToast` also has `update(id, patch)`, which changes a notification in place (`message`, `type`, `duration`, `action`, `dismissible`, `className` or `style`), and `promise(task, { loading, success, error })`, which shows the loading message as a notification that does not expire and turns it into the result when the promise settles (`success` and `error` can be functions of the value or of the reason, and the call returns the same promise). `ToastProvider` takes `position` (`top-end` by default, `top-start`, `bottom-end` or `bottom-start`, following the direction of the page) and `limit` (the most notifications on screen at once: the others wait in a queue and show up as the visible ones close). The countdown of every notification stops while the pointer or the keyboard focus is anywhere in the region. The notification region is a named `role="region"` and not a live region: two hidden announcers, created with the `ToastProvider` and before the first notification, read each toast aloud, with `role="status"` for success, info and warning and `role="alert"` for error. In your own tests, a query such as `getByRole('alert')` also finds the empty announcer: scope it with `within` or look for the text.

## Components

- **Actions:** `Button`, `ButtonLink`, `Link`, `ThemeToggle`
- **Forms:** `Input`, `Textarea`, `NumberInput`, `Select`, `Combobox`, `DatePicker`, `Checkbox`, `CheckboxGroup`, `Switch`, `RadioGroup`, `SegmentedControl`, `Slider`
- **Content:** `Accordion`, `Alert`, `Avatar`, `Badge`, `Card`, `CardButton`, `CardLink`, `Divider`, `Skeleton`, `Table`, `Tabs`, `Tag`
- **Feedback and overlays:** `Loading`, `InlineLoading`, `Progress`, `Modal`, `ConfirmModal`, `Drawer`, `Popover`, `Menu`, `Tooltip`, and the toasts (`ToastProvider` and `useToast`)
- **Navigation and layout:** `Breadcrumbs`, `Footer`, `Layout`, `Navbar`, `Pagination`, `Sidebar`, `Container`, `Flex`, `Grid`
- **Utilities:** `Icon`, `VisuallyHidden`, and the 20 icons the components use inside, in `enchase/icons`

Each one has a page in the [Storybook](https://enchase-docs.othiagosilva.com.br/) and a section in [API.md](API.md).

## Make it yours

`ColorModeProvider` takes a `theme`. Three options cover most apps:

```tsx
import { ColorModeProvider } from 'enchase'
import { shadcn } from 'enchase/styles/shadcn'

export const Providers = ({ children }: { children: React.ReactNode }) => (
  <ColorModeProvider theme={{ style: shadcn, brand: '#0F766E', shape: 'soft' }}>{children}</ColorModeProvider>
)
```

- `brand` is one color (hex or `rgb()`, without transparency), and `createTheme` derives the light and dark palettes from it. The tests of the library sweep hundreds of brand colors, from very light to very dark and from gray to vivid, and require that `validateTheme` finds no pair below the minimum contrast.
- `shape` is the corner radius, a preset on top of the style: `pill`, `soft` or `square`. With no `shape`, the corners are the style's own, which for the default look are close to `soft`, not `pill`.
- `style` changes the look of the whole kit at once. `enchase` is the default, the Lapidado look: cool neutral surfaces, a 1 px border with a short shadow, the brand color only in action, selection and focus, 10 px corners on controls and 16 px on cards, a light fillet on the filled button, and the label above the field (close to `shadcn` in its geometry and states, if that comparison helps you choose between the two). `material2` brings the kit close to the default theme of Material UI v5 (Material Design 2): 4 px corners, uppercase buttons, a floating label and elevation shadows, inspired by its visual language (MIT): a style of Enchase, not a port and not compatible with `@mui/material`. `material3` is the Material 3 look that was the default before, with a floating label and no hook of its own. `shadcn` comes closer to shadcn/ui: a neutral palette, borders instead of shadows, 36 px controls and the label above the field. `workbench` is a neutral, dense look for work screens (24, 32 and 40 px controls, 1 px borders, a blue primary and a compact density of its own), inspired by the visual language of Ant Design (MIT): a style of Enchase, not a port and not compatible with `antd`. Each style is its own entry (`enchase/styles/<name>`); the Lapidado data is already part of the core bundle, since it is the default, and the other four only reach your bundle if you import them.

What you pass overrides the style, and your own CSS overrides both: every part has a `data-slot` and reads variables named `--enchase-<slot>-<property>`, and the full list, generated from the CSS, is in [API.md](API.md). In development the provider warns in the console about color pairs below the minimum contrast. Outside React (build, server, CI), run `validateTheme(createTheme(theme))` from `enchase/theme`.

## Eject

When the CSS hooks, the styles and the props are not enough, `enchase eject` copies the source of a component into your project, and from then on the code is yours:

```bash
npx enchase eject Button Tabs
npx enchase eject --diff Button
```

The copies keep importing from `enchase` whatever the package already exports, and share its contexts and overlays, so they work next to the components of the package. Nothing updates a copy, and `--diff` tells what the library changed since you ejected; the accessibility contract holds for what the package publishes, not for a copy that you change. The command is stable since 0.20: its commands, its options and the format of `enchase.eject.json` are part of the public API, and the layout of the files of a component is not. If it is the behavior of five components that you want under your own markup, the headless hooks below are lighter than a copy. [EJECT.md](EJECT.md) has the rest: what eject promises and what it does not, what is copied, what your project needs, and the license that travels with the code.

## Headless hooks

When the markup has to be yours, five components have a hook that gives you their behavior (the state, the keyboard, the roles and the ARIA attributes) and none of their markup or CSS. They are part of the stable API since 0.20:

```tsx
'use client'

import { useTabs } from 'enchase/headless/tabs'

const items = [{ value: 'one' }, { value: 'two' }]

export const MyTabs = () => {
  const tabs = useTabs({ items })

  return (
    <div>
      <div {...tabs.getListProps({ 'aria-label': 'Sections' })}>
        {items.map((item) => (
          <button key={item.value} {...tabs.getTabProps(item.value)}>
            {item.value}
          </button>
        ))}
      </div>

      {items.map((item) => (
        <div key={item.value} {...tabs.getPanelProps(item.value)}>
          {item.value} panel
        </div>
      ))}
    </div>
  )
}
```

Each hook has an entry of its own, `enchase/headless/tabs`, `pagination`, `segmented-control`, `accordion` and `slider`, which starts with `'use client'` and brings no CSS and no component. The old `enchase/experimental/<name>` paths still work, flagged as deprecated, and go away in 1.0. A getter takes the value of the item and, as a last argument, your own props, where your handlers run first and your `ref` and your `id` are kept. [HEADLESS.md](HEADLESS.md) has the rules and an example of each hook.

## Experimental

`enchase/experimental/<name>` also holds components that are new and not yet part of the stable API, not only the deprecated hook aliases above: their shape can still change outside semver. [VERSIONING.md](VERSIONING.md#experimental) has the rules. Today there are eight components, `Board`, a Kanban board, `CodeBlock`, a block of code with a copy button, `DateRangePicker`, a field for a period, `EmptyState`, the block for when there is nothing to show, `FileUpload`, a field to choose files, `Stepper`, the indicator of a process in steps, `Timeline`, a list of events in order, and `Tree`, a tree of items that open and close, and two hooks, `useTableColumnResize`, which lets the columns of a `Table` be resized, and `useTableVirtualRows`, which draws only the rows of a long `Table` that are in view. The `Board`:

```tsx
'use client'

import { Board } from 'enchase/experimental/board'

const columns = [
  { id: 'todo', title: 'To do' },
  { id: 'done', title: 'Done' }
]

const cards = [
  { id: '1', columnId: 'todo' },
  { id: '2', columnId: 'done' }
]

const saveCardPosition = (id: string, to: { columnId: string; index: number }) => fetch(`/api/cards/${id}`, { method: 'PATCH', body: JSON.stringify(to) })

export const MyBoard = () => (
  <Board
    columns={columns}
    items={cards}
    getItemLabel={(card) => `Card ${card.id}`}
    renderCard={(card) => <span>Card {card.id}</span>}
    onMove={({ item, to }) => saveCardPosition(item.id, to)}
  />
)
```

`Board` is controlled: it never reorders `items` on its own, and calls `onMove` exactly once per move, when a card is dropped in its new position, never while it is only being dragged over it. Treat that call as the moment to persist the move, even to a server, and update `items` to match; if `items` doesn't change, the card goes back to where it was. `sortable` (`true` by default) allows reordering inside a column; with `false`, a move only swaps columns, and a card always lands at the end of the target one. `readOnly` turns off the handle, the dragging and the move menu, and leaves the board a plain, readable list. A column takes a `description`, drawn under its title, and `renderEmpty` replaces the text of a column with no cards. The move menu names each column by its `label`, or by its `title` when that is text, so give a `label` to a column whose title is not plain text; with `sortable={false}` it leaves out the column the card is already in.

Each card's handle is a button: Space or Enter picks it up, the arrow keys move it (Up and Down inside the column, Left and Right to the next or previous column, mirrored in `dir="rtl"`), Home and End jump to the ends of the column, Space or Enter drops it again, and Esc cancels. A per-card menu, "Move {card} to", moves it the same way with no dragging at all, which is also what WCAG 2.2's 2.5.7 (Dragging Movements) asks every drag-and-drop interface to offer.

`DateRangePicker`, from `enchase/experimental/date-range-picker`, is a field for a period with a single calendar, the filter that most admin screens need. Its value is `{ start, end }`, each one a `YYYY-MM-DD` string like the one of `DatePicker`, or `null`, and the range is always in order. A click in the calendar follows one rule: with no date, or with both already chosen, the date starts a range; with only the start chosen, a date on the same day or later closes it and an earlier one becomes the new start. Typing goes by field: the first field changes the start (the range starts again if the new start is after the end) and the second changes the end (the range starts again if the new end is before the start). The field is a group of two text inputs ("Start date" and "End date" in English, or the texts of the `experimental.dateRangePicker` section of the `locale` of the provider, or of the `labels` prop) and a button that opens the calendar, which closes when the range is complete. `startName` and `endName` send the two dates in a form. Like the `Board`, its props, its CSS hooks and its keyboard behavior may still change in a minor version.

`EmptyState`, from `enchase/experimental/empty-state`, is the block for when there is nothing to show: an empty list, a search with no result, a column with no card. It takes a `title` and, optionally, a `description`, an `icon` and `actions`, in three sizes, centered or aligned to the start. The title is a `p` unless `titleAs` asks for a heading, and the block has no role of its own: pass `role="status"` when it appears in answer to an action of the user, such as a filter.

```tsx
import { EmptyState } from 'enchase/experimental/empty-state'
import { Button } from 'enchase'

<EmptyState title="No orders match these filters" description="Change the search or the status to see other orders." actions={<Button variant="outline">Clear filters</Button>} />
```

`FileUpload`, from `enchase/experimental/file-upload`, is a field to choose files: a drop area over a native file input, and the list of what was chosen. It sends nothing over the network, so the upload is yours: read the files from `onValueChange`, or from the form when the field has a `name`. Its value is an array of `File`, controlled with `value` or not with `defaultValue`. `accept` (the format of the native attribute), `maxSize` (in bytes, for each file) and `maxFiles` apply to the dialog and to the files that are dropped alike, and `onReject` receives each refused file with the reason `type`, `size` or `count`. Without `multiple`, choosing again replaces the file. The input is the real control, so it stays in the tab order and takes its name from the `label`, and a live region says what came in and what was refused, in the language of the `experimental.fileUpload` section of the `locale` of the provider (English without one) and `labels` replaces any text. Like the others, its props, its CSS hooks and its `data-slot` names may still change in a minor version.

```tsx
import { FileUpload } from 'enchase/experimental/file-upload'

<FileUpload label="Attachments" name="attachments" accept="image/*,.pdf" maxSize={2_000_000} multiple />
```

`Stepper`, from `enchase/experimental/stepper`, is the indicator of a process in steps, such as a sign up, a checkout or an import: it shows the steps, which one is the current one, which ones are behind and which ones are still to do. It does not draw the content of each step nor the Back and Next buttons, which belong to the app: the app holds the current step and passes it in `value`. The steps before it are complete, and a step with `error` is marked in any position. It is a `<nav>` with an ordered list, the current step has `aria-current="step"`, and the state of each step is written in text for screen readers, not only in color and icon. It is read only until `onValueChange` is passed: then the complete steps become buttons that go back to them, in the natural Tab order, and `linear={false}` lets the user choose the steps to do as well. In a narrow container the labels of the steps that are not the current one are hidden, with no script, and a "Step 2 of 4" text takes their place. The texts come from the `experimental.stepper` section of the `locale` of the provider (English without one), and `labels` replaces them. Like the others, its props, its CSS hooks and its `data-slot` names may still change in a minor version.

```tsx
'use client'

import { useState } from 'react'
import { Stepper } from 'enchase/experimental/stepper'

const steps = [
  { value: 'cart', label: 'Cart' },
  { value: 'shipping', label: 'Shipping', description: 'Where it goes' },
  { value: 'payment', label: 'Payment', optional: true }
]

export const CheckoutProgress = () => {
  const [step, setStep] = useState('shipping')

  return <Stepper ariaLabel="Checkout" steps={steps} value={step} onValueChange={setStep} />
}
```

`Timeline`, from `enchase/experimental/timeline`, is a vertical list of events in order: the history of an order, a career, the activity of an account. Each item takes a `title` and, optionally, a `time`, a `description`, an `icon`, a `tone`, `current` and a free `content`. It has no interaction, no state and no animation: it is an `<ol>` with one `<li>` per item, nothing in it takes the focus, and the current item has `aria-current="true"`. The marker and the connector are decorative, and the tone only colors the marker, so the text always says everything. With `layout="split"` the time sits in a column before the rail, and in a container narrower than 30rem it becomes the stacked layout by itself, by a container query, with no script. Like the others, its props, its CSS hooks and its `data-slot` names may still change in a minor version.

```tsx
import { Timeline } from 'enchase/experimental/timeline'

import type { TimelineItem } from 'enchase/experimental/timeline'

const items: TimelineItem[] = [
  { value: 'placed', title: 'Order placed', time: '9:41', description: 'We received your order.' },
  { value: 'shipped', title: 'Shipped', time: '14:20', tone: 'success', current: true }
]

export const OrderHistory = () => <Timeline ariaLabel="Order history" layout="split" items={items} />
```

`CodeBlock`, from `enchase/experimental/code-block`, is a block of code with a bar, a copy button and scroll. It brings no syntax highlighter: `code` is the text that the button copies and, without `children`, the text that is shown, and `children` is the same listing already highlighted by you, in place of the plain text. Spans with `data-token` set to `keyword`, `string`, `comment`, `number`, `function`, `variable` or `punctuation` take their color from the hooks `--enchase-code-block-token-<kind>-color`, whose defaults pass 4.5:1 on the block in the five styles, light and dark. The bar has the `label` (such as a file name), the `language` and the button, and `showLineNumbers` adds numbers that are not selected, not copied and not read (the `children` are split at the line breaks, spans included, but an element of a component of your own is kept in one line). It is a `<figure>`; the `<pre>` is the region that scrolls and takes the keyboard focus only while it scrolls, and `wrap` breaks the long lines instead. The code always runs from the left to the right, even in a page with `dir="rtl"`, while the bar mirrors. The button copies with `navigator.clipboard`, says "Code copied" in a live region and, if the browser refuses, says so and throws nothing. The texts come from the `experimental.codeBlock` section of the `locale` of the provider (English without one), and `labels` replaces them. Like the others, its props, its CSS hooks and its `data-slot` names may still change in a minor version.

```tsx
import { CodeBlock } from 'enchase/experimental/code-block'

const code = "const total = items.reduce((sum, item) => sum + item.price, 0)"

export const Total = () => (
  <CodeBlock code={code} label="total.ts" language="TypeScript" showLineNumbers>
    <span data-token="keyword">const</span> total <span data-token="punctuation">=</span> items.<span data-token="function">reduce</span>
    <span data-token="punctuation">((</span>sum, item<span data-token="punctuation">)</span> <span data-token="keyword">=&gt;</span> sum <span data-token="punctuation">+</span> item.price<span data-token="punctuation">,</span> <span data-token="number">0</span>
    <span data-token="punctuation">)</span>
  </CodeBlock>
)
```

`Tree`, from `enchase/experimental/tree`, is a tree of items that open and close: folders and files, categories, permissions. Each item of `items` takes a `value` (unique in the whole tree), a `label` and, optionally, an `icon`, `disabled` (it covers the whole subtree: the item still opens and takes the focus, so its content can be read, but nothing in it can be selected or run), `children` (an item with `children`, even an empty list, is one that opens) and a `textValue` for the typing when the label is not a text. The open items are `expandedValues`, or `defaultExpandedValues`, and `selectionMode` is `none` (the default: `onAction` runs on a click or Enter), `single` or `multiple`, which draws a box in every item and, with `cascade`, marks all the enabled descendants of a parent and shows the parent as mixed while only some of them are marked. It follows the tree view pattern of the WAI-ARIA Authoring Practices: a `tree` with one `treeitem` for each item, a single Tab stop that moves with the arrows, Home, End, `*` and typing, and a selection that never follows the focus. A click on the chevron only opens or closes. It does not load children on demand, drag, virtualize, edit labels, select a range or link items yet. Like the others, its props, its CSS hooks and its `data-slot` names may still change in a minor version.

```tsx
import { useState } from 'react'
import { Tree } from 'enchase/experimental/tree'

import type { TreeItem } from 'enchase/experimental/tree'

const items: TreeItem[] = [
  { value: 'projects', label: 'Projects', children: [{ value: 'read', label: 'View projects' }, { value: 'write', label: 'Edit projects' }] },
  { value: 'billing', label: 'Billing', children: [{ value: 'invoices', label: 'View invoices' }, { value: 'plan', label: 'Change the plan', disabled: true }] },
  { value: 'audit', label: 'Audit log' }
]

export const Permissions = () => {
  const [selected, setSelected] = useState<string[]>(['read'])

  return <Tree ariaLabel="Permissions" items={items} selectionMode="multiple" cascade selectedValues={selected} onSelectedValuesChange={setSelected} defaultExpandedValues={['projects']} />
}
```

`useTableColumnResize`, from `enchase/experimental/table-column-resize`, lets the people who read a `Table` change the width of its columns. It is a hook and not a component, and it weighs only for those who import it: the `Table` itself only gained `headerExtra` on a column, a place in the header cell, after the header, that the hook fills with a handle and that is also the place for a filter or a menu button of the column. The hook takes the `columns` of the `Table`, each one with `resizable` (`true` by default), `minWidth` and `maxWidth` in px, the widths (`widths` in px by `key`, or `defaultWidths`, with `onWidthsChange`), and returns `columns` ready for the `Table`, `tableProps` (spread them on the `Table`), `widths` and `reset(key?)`, which takes one column, or all of them, back to the automatic width. Until the first resize the columns with no width stay automatic. The first resize (a drag, a step of the keyboard or the second click) gives a width to every column, the one that each had, and only the column that is resized changes, by what the pointer moved: the others do not move, the table grows or shrinks, it scrolls inside its box when it goes past it and leaves empty space at the end when it is smaller than the box. From then on the width of the table is the sum of the columns, and `--enchase-table-element-min-width` has no effect on it. The width kept is the one that the browser really gave, so a column does not get narrower than its content. `reset(key)` takes one column back to automatic and `reset()` takes all of them, and then the table fills the box again. The handle is a `separator` that takes the focus: the arrows change the width by 16 px (64 px with Shift), Home and End go to the limits, Enter goes back to automatic and Escape cancels a drag. With the pointer, dragging changes the width, a double click goes back to automatic, and a click without moving waits for a second click anywhere in the table that says where the column ends, so that there is a way that does not drag (2.5.7 of WCAG 2.2). The table does not render again while it drags: the state is written when the pointer is released.

```tsx
'use client'

import { Table } from 'enchase'
import { useTableColumnResize } from 'enchase/experimental/table-column-resize'

import type { TableResizeColumn } from 'enchase/experimental/table-column-resize'

type Customer = { id: string; name: string; city: string }

const columns: TableResizeColumn<Customer>[] = [
  { key: 'name', header: 'Customer', rowHeader: true, minWidth: 96 },
  { key: 'city', header: 'City', maxWidth: 320 }
]

const customers: Customer[] = [
  { id: '1', name: 'Ana', city: 'Recife' },
  { id: '2', name: 'Bruno', city: 'Curitiba' }
]

export const Customers = () => {
  const resize = useTableColumnResize({ columns, defaultWidths: { name: 240 } })

  return <Table caption="Customers" {...resize.tableProps} columns={resize.columns} rows={customers} getRowKey={(customer) => customer.id} />
}
```

`useTableVirtualRows`, from `enchase/experimental/table-virtual-rows`, draws only the rows of a long `Table` that are in view, and the scroll behaves as if all of them were there. Like the column resize, it is a hook and not a component, and it weighs only for those who import it: the `Table` itself only gained three small props that also serve a page that comes from the server, `rowCount` (how many rows the whole set has, which writes `aria-rowcount` and the `aria-rowindex` of each row), `rowOffset` (the position, in the whole set, of the first row of `rows`, which also keeps the stripes by position) and `allRowKeys` (the keys of the whole set, which make the box in the header read and toggle all of them). The hook takes `rows`, all of them, and `getRowKey`, which is required and gets the index in the whole set, and returns `tableProps` (spread them on the `Table`: the window in `rows`, `getRowKey`, `rowCount`, `rowOffset`, `allRowKeys`, the `ref` of the root and a `style` that holds the room of the rows that are not drawn), `range` (`{ start, end }` of the window, `end` not included) and `scrollToIndex(index, { align })`, with `align` `start` (the default), `center`, `end` or `nearest`. The options are `estimatedRowHeight` (in px, for the rows that were never drawn; without it, the average of the closed rows that were measured, starting from 44), `overscan` (the rows to draw on each side, 10 by default), `enabled` (`true` by default; with `false` it returns all the rows and measures and listens to nothing) and `ref`, `style` and `className`. Give these three to the hook and not to the `Table`: a `ref` after the spread takes the place of the one of the hook, which then finds no root and does nothing, while a `style` or a `className` after it only makes the hook write its variables on the root as the rows are measured, and lose them for the render of the server. It works with no setup where the root of the `Table` scrolls, because the app limited its height (`style={{ maxBlockSize: 480 }}` with `stickyHeader`), and where the page scrolls and the table is only a long stretch of it, or any ancestor does: the window is the part of the body that is in view inside every box that clips it. The rows that are drawn are measured by their key, the rows that were never drawn use the estimate, an open detail row counts with its row, and when a row above the one in view is measured the scroll moves by the same amount, so the row in view does not jump. The room of the rows that are not drawn is a pseudo-element before and another after the `<tbody>`, which are not rows to a screen reader, and so the stripes follow `rowOffset`. While it is on, the table uses `table-layout: fixed`, so that the width of a column does not jump when the window changes rows: the columns without a `width` share the space equally, give a `width` to those that need more, and the fixed columns and `useTableColumnResize` (spread the `tableProps` of both hooks) work as before. If a control that has the focus leaves the window, the focus goes to the root of the `Table`, which can take it by code, and it does not come back to the row by itself. Without layout (the server, the first render, jsdom) it draws the first 24 rows, the same on the server and in the client, and adjusts after it measures. What it takes away: the search of the browser (Ctrl+F) only finds the rows that are drawn, a screen reader in browse mode only walks them (`aria-rowcount` says how many there are), Tab only reaches the controls of the rows that are drawn (and after the focus went to the root, the next Tab goes to the first row drawn, which is in the margin above the rows in view, so the page scrolls back to it), printing only prints the window, and a browser stops growing an element at about 17 million pixels in Firefox and 33 million in Chromium and Safari, which is some 400,000 and 800,000 rows of 40 px. When those limits matter, use pagination with `rowCount`, `rowOffset` and `allRowKeys`.

```tsx
'use client'

import { Table } from 'enchase'
import { useTableVirtualRows } from 'enchase/experimental/table-virtual-rows'

import type { TableColumn } from 'enchase'

type Entry = { id: string; name: string; amount: number }

const columns: TableColumn<Entry>[] = [
  { key: 'id', header: 'Id', rowHeader: true, width: '6rem' },
  { key: 'name', header: 'Name' },
  { key: 'amount', header: 'Amount', align: 'end', width: '8rem' }
]

export const Entries = ({ entries }: { entries: Entry[] }) => {
  const virtual = useTableVirtualRows({ rows: entries, getRowKey: (entry) => entry.id, style: { maxBlockSize: 480 } })

  return <Table caption="Entries" columns={columns} stickyHeader {...virtual.tableProps} />
}
```

## Density

`data-density="compact"` on `<html>` tightens the whole kit: shorter controls and bars, 32 px targets and a tighter space scale. It is plain CSS, with no prop and no API of its own.

```html
<html lang="en" data-density="compact">
```

In Next.js (App Router) that is the `<html>` of the root layout. From the client, set `document.documentElement.dataset.density = 'compact'` and go back with `document.documentElement.removeAttribute('data-density')`; switching at run time works. The attribute goes on `<html>` and only there, unlike `data-theme`: on a `div` or on `<body>` it does nothing, so there are no density islands. There is no `spacious` and no way back to the default inside a compact tree, and the type, the radius and the drawing of the checkbox, the radio, the switch, the icons and the avatar do not change.

- **Not for touch-first interfaces.** The target size goes down to 32 px with any pointer. The floor of 24 px (WCAG 2.5.8) still holds, and `--enchase-hit-size-lg`, for the buttons that open, close or collapse a navigation, stays at 44 px.
- **A style can carry its own compact.** `defineStyle` takes `density: { compact: { tokens, hooks } }`, which takes the place of the default block while the style is active; `workbench` does it, with 10 tokens and 30 hooks, and keeps the targets at 24 px or more without shrinking the type. `enchase` and `shadcn` declare none, and their CSS is the one of before.
- **The `shadcn` style is half compact.** It declares its own measures, so it follows the tokens (buttons, fields, tabs and paddings) and keeps the heights that it fixes itself: the accordion, the table rows, the menu items, the sidebar and the bars.
- **Your own tokens.** In `enchase/styles.css`, which has no layer, a token of yours on `:root` loses to the compact block. Use `enchase/styles.layer.css` with `cssLayer="enchase-theme"`, where your CSS without a layer always wins, or write `html:root[data-density='compact'] { ... }`. A hook of yours wins in both.

The Storybook has a Density item in the toolbar and a System/Density page with the tokens, the hooks and the size of each part in the three styles, and what `shadcn` follows and what it does not.

## Good to know

- **No router needed.** `Link`, `ButtonLink`, the items of `Sidebar` and `Navbar`, `Breadcrumbs` and the links of `Footer` are real `<a href>`. Give `UIProvider` a `navigate` function and a plain click on a route of your app goes through it; without one, the links reload the page. `currentHref` marks the active item. A route item is marked `aria-current="page"` when `currentHref` is its route or is inside it (`/docs` on `/docs/api`), and `/` marks only the home; give an item `exact: true` and it is the current page only on its own route (ignoring a trailing slash, the query and the hash), which is what a home that is not `/`, such as `/en` on a site with the language in the address, needs so that it is not marked on every page. In the `Breadcrumbs` that the `Layout` derives, an `exact` item that is the parent route of the page opens the trail the way the home at `/` does.
- **Languages and RTL.** The accessibility texts come from the `locale` of `UIProvider`: English by default, and `ptBR` ships in `enchase/locales`. A custom locale with `dir: 'rtl'` covers right-to-left languages. The pieces of `enchase/experimental` that have texts of their own (`Board`, `CodeBlock`, `DateRangePicker`, `FileUpload`, `Stepper` and `useTableColumnResize`) read them from an optional `experimental` section of the same object, with one key for each piece (`ptBR.experimental.board`, `ptBR.experimental.stepper`...): English is built into each piece, a locale of yours adds a language by writing that section, in part if you like, and the `labels` of the piece win over it. `en` and `ptBR` fill every text of every piece. A locale that has no `experimental` section leaves these pieces in English, whatever its tag says, so an app that wrote its own `pt-BR` locale spreads the section of `ptBR` into it (`{ ...myLocale, experimental: ptBR.experimental }`). The section follows the rules of the experimental entries, piece by piece: its keys and texts may change in a minor version, and the texts of a piece move to `messages` when the piece is promoted. The `DatePicker` and the `NumberInput` also take their own `locale` prop, a BCP 47 tag such as `en-GB` or `de`, to write, read and name their dates and numbers in another language than the provider's, while their texts and their direction still come from the provider. The CSS uses logical properties, and what has to be mirrored (the directional icons, the thumb of the switch, the notch of the floating labels) follows the `dir` attribute of the document or of an ancestor, whatever its `lang`, through plain attribute selectors that no build step rewrites. Setting `dir="rtl"` on `<html>` is up to your app, and a `dir="ltr"` island inside a right-to-left page is not un-mirrored. The tag also decides how dates and numbers are written, and a malformed tag (`en_US`, an empty string) or one that the `Intl` of the environment does not know (`xx`, or any language but English on a Node built with `small-icu`) falls back to `en` with no error: the server and the browser write the same date or number only if both know the tag, so run the server on a Node with full ICU (the official builds, since Node 13) and use standard BCP 47 tags such as `en-GB` (WebKit does not normalize `en-UK`).
- **Server rendering.** The components render on the server without hydration errors. The package is marked `'use client'`, so server pages and layouts import the components directly.
- **Forms.** The fields work with react-hook-form and a Zod schema, with no adapter, and the [forms guide](https://enchase-docs.othiagosilva.com.br/?path=/docs/system-forms-guide--docs) in the Storybook has a complete form to copy. A validation message goes in the `error` prop of the field, which marks it with `aria-invalid` and announces the message as an alert.
- **Overlays and local themes.** `Modal`, `ConfirmModal`, `Drawer`, `Popover`, `Menu`, the list of the `Combobox`, the calendar of the `DatePicker`, `Tooltip`, the `Loading` overlay and the notification region of `ToastProvider` render in a portal on `<body>`. The theme reaches them, because its variables live on `:root` and `[data-theme]`, but a variable that you override on an element of your app does not, because inheritance follows the DOM tree. Pass `container`, an element or a function that returns one, to render the overlay inside that element so it inherits your overrides; a notification region inside the page stays reachable when a modal makes the rest of the page inert. The overlays are `position: fixed`. An ancestor of the container with `transform`, `filter` or `contain` becomes their containing block, and the library places the overlay relative to it, so it still sits next to its trigger and follows it when the page or the container scrolls; but that ancestor also clips the overlay when it has an `overflow` other than `visible`, so the overlay flips or shrinks to the room it has inside it, and one that creates a stacking context (`z-index`, `opacity`, `isolation`) confines the `z-index` of the overlay to it. The panel of a `Modal` and the panel of a `Drawer` have none of these, so an overlay given a `container` inside either one is placed against the window and is not cut by the panel, and it works whether it is an element or a function that returns one attached after the first render (a `ref` of the body of the dialog or of the drawer, for instance), and the overlay can leave the panel. When the overlay has to leave a box that does clip, pick a container outside it: the default, `<body>`, is the safest.
- **Two stylesheets.** `enchase/styles.css` is the one in the quick start. `enchase/styles.layer.css` is the same CSS inside `@layer enchase`, so any unlayered CSS of yours wins in any order. Import one of them, never both.
- **Only the CSS you use.** `enchase/css/<name>.css` is the CSS of one component (`button.css`, `button-link.css`, `date-picker.css`): the rules of `enchase/styles.css`, cut by component, so an app that uses a few components ships less CSS. A component can need the CSS of others, and `enchase/css/index.json` says which: for each component it gives the `file`, the `needs` to import before it (in the order to import them: `button-link` needs `icon`, `button` and `visually-hidden`), the CSS modules of the sources that make the file (`files`) and its size in `bytes` and in `gzip`. To use several components, import the union of their `needs` and of the components, in the order of the map, as `import 'enchase/css/icon.css'` and then `import 'enchase/css/button.css'`; to put them in a layer, declare `@layer enchase-theme, enchase-base, enchase;` and `@import 'enchase/css/button.css' layer(enchase);`. Use these files or `enchase/styles.css`, never both, and keep `enchase/theme.css` for the theme.
- **A warning when the CSS is missing.** `enchase/styles.css`, `enchase/styles.layer.css` and every file of `enchase/css/` set `--enchase-stylesheet: 1` on `:root`, and `enchase/theme.css` does not. In development, once per page, `ColorModeProvider` and `UIProvider` read it with `getComputedStyle`, after the page has loaded (so a stylesheet that comes by `<link>` is not missed), and if it is empty they log one `[enchase]` warning with what to import: `enchase/styles.css`, or the files of `enchase/css/` that `enchase/css/index.json` lists for your components. The check is removed from a production build, and it stays quiet in jsdom and happy-dom, because the tests of an app usually load no CSS. An app that uses the theme with its own CSS and no styled component can ignore it, or import any file of `enchase/css/`. An app that imports the files of `enchase/css/` only in routes it loads later (with `lazy`) also gets the warning on the first page, because the check runs once: import one of them with the entry of the app, such as `enchase/css/visually-hidden.css`, and the warning goes away.

## Package entries

| Entry | Contents |
| --- | --- |
| `enchase` | Components, providers, hooks and types. Marked `'use client'`. |
| `enchase/theme` | `createTheme`, `defineStyle`, `validateTheme`, `validateMotion`, `contrastChecks`, `contrastRatio`, `spring`, `timedSpring`, `themeCss` and the tokens (`baseTokens`, `defaultTheme`, `lightTheme`, `darkTheme`, `breakpoints`, `colorRoles`, `themeModes`, `defaultThemeCss`), with their types. Nothing else is public. No React. |
| `enchase/styles/<name>` | One visual style per entry: `enchase/styles/enchase` (the Lapidado look, the default), `enchase/styles/material2`, `enchase/styles/material3`, `enchase/styles/shadcn` and `enchase/styles/workbench`. Data only, no React. The Lapidado data is already part of the core bundle; the other four reach your bundle only if you import them. |
| `enchase/locales` | `en` and `ptBR` (`{ locale, dir, messages, experimental? }`). Data only. |
| `enchase/icons` | The 20 icons the components use inside, one component per icon. Works in Server Components. |
| `enchase/headless/<name>` | One headless hook per entry (`tabs`, `pagination`, `segmented-control`, `accordion` and `slider`), with its types. For Client Components, with no CSS and no component. |
| `enchase/experimental/<name>` | The old path of the same five hooks: a deprecated alias, removed in 1.0. Use `enchase/headless/<name>`. |
| `enchase/experimental/board` | `Board`, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/empty-state` | `EmptyState`, the "nothing here" block, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/date-range-picker` | `DateRangePicker`, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/file-upload` | `FileUpload`, the field to choose files, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/stepper` | `Stepper`, the indicator of a process in steps, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/timeline` | `Timeline`, the vertical list of events in order, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/code-block` | `CodeBlock`, a block of code with a bar, a copy button and scroll, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/tree` | `Tree`, a tree of items that open and close, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/table-column-resize` | `useTableColumnResize`, the hook that lets the columns of a `Table` change their width, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/experimental/table-virtual-rows` | `useTableVirtualRows`, the hook that draws only the rows of a long `Table` that are in view, new and not yet part of the stable API. See [Experimental](#experimental). |
| `enchase/styles.css` | The CSS of the components. |
| `enchase/styles.layer.css` | The same CSS inside `@layer enchase`. |
| `enchase/css/<name>.css` | The CSS of one component, cut from `enchase/styles.css`. `enchase/css/index.json` is the map: the file of each component and the files it needs. |
| `enchase/theme.css` | The variables of the default theme, light and dark, as a static file. |

Consumers import only from these entries. The internal code (`src/`) is not public.

## What is verified, and what is not

The contract in full, with the test or the script behind each claim, is in [ACCESSIBILITY.md](ACCESSIBILITY.md).

Verified by automated tests:

- Every component passes axe (vitest-axe) in jsdom, and the flows of focus, `inert`, scroll lock, stacked Esc and focus restoration run in real Chromium, Firefox and WebKit.
- The color pairs of the default palette (light and dark) reach 4.5:1 for text and 3:1 for field borders and the focus ring. `createTheme` throws on an invalid color, and `validateTheme` lists the pairs below the minimum.
- Interactive targets are at least 24 × 24 px, and the components respect `prefers-reduced-motion` (the movement goes away, the fade stays).
- Server rendering and hydration run without errors in 6 environment variants (width, saved theme, dark system and reduced motion), plus a minimal Next 15 app (`npm run test:next`) that imports the components in a Server Component.
- Your `className` wins over the library's rest styles in any load order, a class that names a state wins over the library's rule for that state, and an element selector of yours loses to every rule of the library, proved in browsers. [STYLING.md](STYLING.md) says what wins over what.
- The compact density, in real Chromium, Firefox and WebKit: the size of each part in both styles, targets of 24 px or more (but the thumb of the `Slider`), the same default look with no attribute, nothing changing when the attribute is on an element other than `<html>`, and the precedence against the layered stylesheet and against your CSS.

Not guaranteed:

- Full WCAG conformance. The library checks what its tokens and tests cover, and it does not replace an audit or testing with screen readers: nothing was tested with NVDA, JAWS or VoiceOver (a script for whoever wants to run that test is in [ACCESSIBILITY.md](ACCESSIBILITY.md#a-script-for-screen-reader-tests), and the project has not run it), and manual review in real Safari is still needed.
- The contrast of custom themes written in `hsl()`, `oklch()` or `oklab()`. Those formats are not measured, and the warning says how many pairs went unchecked.
- Velocity gestures (swipe to dismiss, inertia). They don't exist yet.
- The compact density outside the built-in styles. The default block is a set of absolute values chosen for `enchase`, `material2`, `material3` and `shadcn` (`workbench` brings its own compact): a style of your own, made with `defineStyle`, receives the same block and can replace it with its own compact (`density`), but the values it declares are its own and the library does not check them against the default size of the style, so in a style whose default is already denser, some parts may not compact, or may even grow (the floor of 24 px still holds).

## Documentation

- [Storybook](https://enchase-docs.othiagosilva.com.br/): every component, interactive, plus the pages about the theme, the shape, the styles, the density and the motion.
- [EJECT.md](EJECT.md): `enchase eject`, to copy a component into your project and own the code.
- [HEADLESS.md](HEADLESS.md): the hooks that give the behavior of five components without their markup.
- [VERSIONING.md](VERSIONING.md): what is the public API, what a breaking change is, how a deprecation works and what experimental means.
- [ACCESSIBILITY.md](ACCESSIBILITY.md): what is tested, in which engines, and what is not, screen readers included.
- [MIGRATION.md](MIGRATION.md): what to check when you upgrade, one page for each minor version since 0.10.
- [SECURITY.md](SECURITY.md): how to report a vulnerability in private, and what to expect.
- [API.md](API.md): props, types, defaults, hooks and CSS hooks of every component. It ships inside the package, in `node_modules/enchase/API.md`.
- [README.pt-BR.md](https://github.com/thiagopedro99/enchase/blob/main/README.pt-BR.md): the full guide, with routing and how each `href` is handled, the theme in depth, how to create a style, motion, customization by CSS, the density, server rendering and tests.

The Storybook, `API.md` and `CONTRIBUTING.md` are in English. The full guide is `README.pt-BR.md`, in Portuguese.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See the [LICENSE](LICENSE) file.

## Author

**Thiago Silva** — [GitHub](https://github.com/thiagopedro99)
