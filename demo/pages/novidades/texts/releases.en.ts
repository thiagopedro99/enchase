import type { ReleasesTexts } from '../types.ts'

export const releaseTexts: ReleasesTexts = {
  '0.40.0': {
    title: 'Checkboxes and switches that test tools can click',
    summary: 'The native input of the `Checkbox`, the `Switch` and the `RadioGroup` now covers the drawing, so `click()` and `check()` of Playwright work on them. In development the providers warn when the stylesheet of the library is not loaded.',
    groups: {
      novo: [
        'In development, `ColorModeProvider` and `UIProvider` log one `[enchase]` warning when the stylesheet of the library is not loaded, with what to import. It is removed from a production build and stays quiet in jsdom and happy-dom.'
      ],
      mudou: [
        'A Playwright click on the box, the track or the ring (`[data-slot="checkbox-box"]`, `switch-track`, `radio-group-control`) is now intercepted by the input. Click the input or the label, or pass `force: true`.',
        'The size of the input comes from the hooks of the drawing, so CSS that resizes the box, the track or the ring should set the hook.'
      ],
      corrigido: [
        '`click()`, `check()` and `setChecked()` of Playwright, and `userEvent.click` of the browser mode of Vitest, reach the `Checkbox`, the `Switch`, the `RadioGroup`, the `CheckboxGroup` and the row selection of the `Table`. Nothing that is drawn changes.'
      ]
    },
    migration: {
      text: 'Nothing to change unless a browser test clicks the drawing of one of these controls, or your CSS resizes it without its hook.',
      blocks: [
        { label: 'Reach the control by its role', code: "await page.getByRole('checkbox', { name: 'Accept the terms' }).check()\nawait page.getByRole('switch', { name: 'Notifications' }).setChecked(true)" },
        { label: 'Resize the box by its hook', code: ".terms {\n  --enchase-checkbox-box-size: 1.25rem;\n}" }
      ]
    }
  },
  '0.39.0': {
    title: 'The state of each upload in the file field',
    summary: 'The experimental `FileUpload` shows how each file is going: in the queue, uploading with a progress bar, uploaded, or failed with a button to try again. The app still does the upload. The refusals now also show on the screen.',
    groups: {
      novo: [
        '`itemState` on `FileUpload`: a function that returns `{ status, progress?, message? }` for each file, with `status` `queued`, `uploading`, `done` or `error`. The item shows it on a second line, and takes `data-state`.',
        '`onRetry` on `FileUpload`: an item in error gets a "Try again" button, and the focus goes to the remove button of the same item when it is pressed.',
        'The field announces when a file is uploaded or fails, in one sentence for the files that change together. The queue and the progress are never announced.',
        'A new story, `UploadingToABucket`, with the pattern of an upload straight to storage.'
      ],
      mudou: [
        'The refusals of the `FileUpload` now also show on the screen, in a list under the drop area that describes the input. Until 0.38.0 they were only announced.'
      ]
    },
    migration: {
      text: 'Nothing to change if you do not use the `FileUpload`. To show the state of each upload, pass `itemState`. If your app already lists the refusals, keep one of the two lists.',
      blocks: [
        { label: 'The state of each file', code: "<FileUpload\n  label=\"Attachments\"\n  multiple\n  value={files}\n  onValueChange={setFiles}\n  itemState={(file) => states.get(file)}\n  onRetry={(file) => send(file)}\n/>" },
        { label: 'Keep your own list of refusals', code: "[data-slot='file-upload-rejections'] {\n  display: none;\n}" }
      ]
    }
  },
  '0.38.0': {
    title: 'The whole side menu inside the navigation',
    summary: 'The permanent `Sidebar` is now the navigation landmark itself, with its header and footer inside. `VisuallyHidden` can be a `div`, and the documentation says how to put an icon in a button and how to test a `Switch`.',
    groups: {
      novo: [
        '`as` on `VisuallyHidden`: `span`, the default, or `div`. Use `div` to hide block content, such as a table or a list, which a `span` cannot hold.',
        'Documentation: the `Button` has no icon prop, the icon goes in as a child. Its `danger` variant is painted with `--enchase-color-error`, and no `danger` token exists.',
        'Documentation: how to act on a `Switch`, a `Checkbox` or a `RadioGroup` in a test. In Playwright, click the label text or focus the control and press Space, because the input is visually hidden.'
      ],
      mudou: [
        'The root of the permanent `Sidebar` is a `<nav>`, and `[data-slot="sidebar-nav"]` is a `<div>` inside it. What is drawn is the same, pixel by pixel. The drawer variant did not change.',
        'The `ref` of the `Sidebar` and of the `VisuallyHidden` is typed as `Ref<HTMLElement>`. A ref typed for a `div` or for a `span` still compiles.'
      ],
      corrigido: [
        'The header, the footer and the collapse button of the permanent `Sidebar` were outside every landmark, and axe reported them with the rule `region` on a wide screen. They are now inside the navigation.'
      ]
    },
    migration: {
      text: 'Nothing to change in most apps. If your CSS reaches the list of the sidebar by the tag, use the `data-slot` alone. And a hidden table can now go in a `VisuallyHidden` with `as="div"`.',
      blocks: [
        { label: 'Selector that matches in both variants', code: "[data-slot='sidebar-nav'] {\n  padding-block: 1rem;\n}" },
        { label: 'A table hidden from sight', code: '<VisuallyHidden as="div">\n  <table>\n    <caption>Visits per month</caption>\n    <tbody>\n      <tr>\n        <th scope="row">January</th>\n        <td>1,204</td>\n      </tr>\n    </tbody>\n  </table>\n</VisuallyHidden>' }
      ]
    }
  },
  '0.37.0': {
    title: 'The name of an option includes its description',
    summary: 'An option of the `Combobox` with a `description` is now named by the label followed by the description. The documentation has its own address, and the package is now built with Vite 8.4, with the order of the CSS fixed.',
    groups: {
      mudou: [
        'An option of the `Combobox` with a `description` is named by its content: the label followed by the description. In 0.36.0 the name was the label alone. What is drawn is the same, and the field still shows only the label after a choice.',
        'The option no longer carries `aria-labelledby` and `aria-describedby`. An option without a `description` is still named by its label.',
        'The documentation is at enchase-docs.othiagosilva.com.br, and the links of the package point to it. The old address redirects to the same page.',
        'The order of the rules in `styles.css` now comes from a list kept in the repository, not from the order in which the bundler reads the modules. The order is the one of 0.36.0.'
      ]
    },
    migration: {
      text: 'Nothing to change in the app. It only changes for a test that finds an option with a description by its name: use the label and the description together.',
      blocks: [{ label: 'Test that finds an option with a description', code: "screen.getByRole('option', { name: 'Pro For small teams' })" }]
    }
  },
  '0.36.0': {
    title: 'Options with a description and a group',
    summary: 'The options of the `Combobox` get a second line of description and a group heading. And what opens inside a `Modal` or a `Drawer` with `container` now shows in the right place. This site got a search, built with both.',
    groups: {
      novo: [
        '`description` on the options of the `Combobox`: a second line under the label. The screen reader says the label and then the description, and the field still shows only the label after a choice.',
        '`group` on the options of the `Combobox`: the options of the same group appear together under a heading, and the arrows never stop on the heading. A group with no option left by the filter is not drawn.',
        'Both work with `multiple`. The default filter still looks at the label only: pass a `filter` of your own to search the description too.',
        'Site: a search at the top of every page, also with Ctrl K, that finds the pages of the site, the versions and the documentation of each component.'
      ],
      mudou: [
        'The panel of the `Modal` and of the `Drawer` no longer has a `transform` at rest. Animation, corners, scrolling and focus are the same. An element with `position: fixed` inside them is now placed against the window, not against the panel.'
      ],
      corrigido: [
        'With `container` inside a `Modal` or a `Drawer`, the list of the `Combobox`, the `Popover`, the `Menu`, the calendars and the `Tooltip` open in the right place and are not cut by the panel.',
        'A wide list of the `Combobox` or a wide `Popover`, near the right edge of the window, is no longer squeezed.'
      ]
    },
    migration: {
      text: 'Nothing to change in most apps. If you had a fixed element of your own inside a `Modal` or a `Drawer` that relied on the panel to be placed or to be cut, switch it to `position: absolute` inside a positioned parent.',
      blocks: [
        { label: 'Options with a description and a group', code: "const options = [\n  { value: 'table', label: 'Table', description: 'Components', group: 'Documentation' },\n  { value: 'forms', label: 'Forms with validation', group: 'Site' },\n  { value: 'theme', label: 'Theme builder', group: 'Site' }\n]\n\n<Combobox label=\"Search\" options={options} onValueChange={open} />" },
        { label: 'List inside a dialog', code: "const body = useRef<HTMLDivElement>(null)\n\n<Modal open={open} onClose={close} title=\"Search\">\n  <div ref={body}>\n    <Combobox label=\"Search\" options={options} container={() => body.current} />\n  </div>\n</Modal>" }
      ]
    }
  },
  '0.35.0': {
    title: 'One file per language',
    summary: 'The texts of the experimental pieces now come from the same locale object of `UIProvider`, so a new language is one file. A menu item gets `exact`, to be the current page only on its own route. And this site now speaks English too.',
    groups: {
      novo: [
        '`exact` on the items of `Sidebar`, `Navbar` and `Layout`: the item is marked as the current page only on its own route, not on the routes inside it. It is what a home that is not `/`, such as `/en`, needs.',
        'An `experimental` section in the locale object: it holds the texts of `Board`, `CodeBlock`, `DateRangePicker`, `FileUpload`, `Stepper` and `useTableColumnResize`. The `ptBR` and the `en` of the library come with it filled in.',
        'To take a language to these pieces, write the section in your object, in whole or in part: what is missing stays in English, and the `labels` prop of each piece still wins.',
        'The six pieces got lighter, because only the English stays inside them.',
        'Site: every page in Portuguese and in English, with the language in the address, as in `/tema` and `/en/theme`, and two new pages, the theme builder and the forms guide.'
      ],
      mudou: [
        'A locale object written by hand with `locale` set to `pt-BR` and without the `experimental` section used to get Portuguese in these six pieces and now gets English. Apps that pass the `ptBR` of the library see no difference.',
        'The `ptBR` file grows by about 0.9 kB with gzip, because it carries the texts of the pieces.'
      ]
    },
    migration: {
      text: 'Nothing to change if you use the `ptBR` or the `en` of the library. If your app writes its own locale object in Portuguese, add the `experimental` section of `ptBR` to it. In a menu whose home is not `/`, mark the home item with `exact`.',
      blocks: [
        { label: 'Locale written by hand', code: "import { ptBR } from 'enchase/locales'\n\nimport type { Locale } from 'enchase/locales'\n\nconst locale: Locale = {\n  locale: 'pt-BR',\n  dir: 'ltr',\n  messages: myMessages,\n  experimental: ptBR.experimental\n}" },
        { label: 'Home away from the root', code: "const sections = [\n  {\n    id: 'site',\n    items: [\n      { id: 'home', label: 'Home', href: '/en', exact: true },\n      { id: 'theme', label: 'Theme', href: '/en/theme' }\n    ]\n  }\n]\n\n<Navbar logo=\"Atlas\" sections={sections} />" }
      ]
    }
  },
  '0.34.0': {
    title: 'Tables with thousands of rows',
    summary: 'The new `useTableVirtualRows` is an experimental hook that makes the `Table` draw only the rows in view. The `Table` also gets three props for apps that show part of a longer list, such as a page that comes from the server. Nothing that already existed changed.',
    groups: {
      novo: [
        '`useTableVirtualRows`, in `enchase/experimental/table-virtual-rows`: with ten thousand rows, the table draws only the ones in view, and scrolling behaves as if all of them were there. Outside the `Table`, the hook only weighs on those who import it.',
        'The hook works with no setup when the table scrolls, when the page scrolls or when a parent container scrolls. Rows can have different heights and open a detail, and what is in view does not jump while the rows above are measured.',
        '`scrollToIndex` takes you to a row by its index, aligned to the start, the center or the end.',
        '`Table`: `rowCount` and `rowOffset` tell the screen reader the size of the whole list and the position of each row, and keep the stripes on the same rows from one page to the next.',
        '`Table`: `allRowKeys` makes the header checkbox select the whole list, not only the rows of the page.',
        'Examples page: a new screen, the long list, with ten thousand records, and the orders screen selects the orders of every page.'
      ]
    },
    migration: {
      text: 'Nothing to change. When you turn the hook on, the table switches to the fixed layout: columns without a `width` share the space equally, so set the width of the narrow columns. Browser search, printing and a screen reader in browse mode only reach the rows that are drawn: when that matters, prefer pagination. The hook is experimental: its API can change in a minor version, and the notes say so.',
      blocks: [
        { label: 'Long list', code: "import { Table } from 'enchase'\nimport { useTableVirtualRows } from 'enchase/experimental/table-virtual-rows'\n\nconst virtual = useTableVirtualRows({\n  rows: records,\n  getRowKey: (record) => record.id,\n  style: { maxBlockSize: 480 }\n})\n\n<Table caption=\"Records\" columns={columns} stickyHeader {...virtual.tableProps} />" },
        { label: 'Page that comes from the server', code: '<Table\n  caption="Orders"\n  columns={columns}\n  rows={page.orders}\n  rowCount={page.total}\n  rowOffset={(page.number - 1) * page.size}\n  allRowKeys={allIds}\n  selectedKeys={selected}\n  onSelectedKeysChange={setSelected}\n/>' }
      ]
    }
  },
  '0.33.0': {
    title: 'Tree and resizable columns',
    summary: '`Tree`, a tree of items that open and close, and `useTableColumnResize`, a hook to resize the columns of the `Table`, both experimental, arrive in this version. The `Table` columns get a slot in the header, and the `Stepper` changes the highlight of a clickable step. Nothing that is stable changed.',
    groups: {
      novo: [
        '`Tree`, in `enchase/experimental/tree`: items that open and close, single or multiple selection, and `cascade` to mark a whole group, as in a list of permissions. A `disabled` item disables the whole branch, which still opens to be read.',
        'The `Tree` has full keyboard support: arrows, Home and End, `*` to open the siblings, and typing the start of a name to jump to it. It is a single stop of the Tab key.',
        '`useTableColumnResize`, in `enchase/experimental/table-column-resize`: gives back the columns with a resize handle. You can drag it, use the arrows or, without dragging, click the handle and then click where the column should end.',
        'On the first resize the other columns keep the width they have, and only the one with the handle changes. Outside the `Table`, the hook only weighs on those who import it.',
        '`Table` columns: `headerExtra`, a slot in the header for a filter or menu button, kept out of the column name that the screen reader reads.',
        'Examples page: the orders screen resizes its columns, and the settings screen has a permissions tab with a tree.'
      ],
      mudou: [
        '`Stepper` (experimental): on a clickable step, the plate that covered the whole step is gone. Now the marker gets a highlight and the label gets an underline. The focus ring is drawn inside the step. At rest nothing changes.'
      ]
    },
    migration: {
      text: 'Nothing to change in what is stable. If you style the hover of a `Stepper` step through the button layer, style the marker and the label instead. The `Tree` and the hook are experimental: their API can change in a minor version, and the notes say so.',
      blocks: [
        { label: 'Resize columns', code: "import { Table } from 'enchase'\nimport { useTableColumnResize } from 'enchase/experimental/table-column-resize'\n\nconst resize = useTableColumnResize({ columns })\n\n<Table {...resize.tableProps} columns={resize.columns} rows={orders} />" },
        { label: 'Permissions tree', code: "import { Tree } from 'enchase/experimental/tree'\n\n<Tree\n  ariaLabel=\"Permissions\"\n  items={permissions}\n  selectionMode=\"multiple\"\n  cascade\n  selectedValues={granted}\n  onSelectedValuesChange={setGranted}\n/>" }
      ]
    }
  },
  '0.32.0': {
    title: 'Sticky columns and expanding rows in the table',
    summary: 'The `Table` gets sticky columns and rows that open a detail, and two experimental components arrive: the `Timeline`, a list of events in order, and the `CodeBlock`, a block of code with a copy button. Nothing that already existed changed.',
    groups: {
      novo: [
        'Sticky columns in the `Table`: `sticky` with `start` or `end` on a column keeps it in view while the others scroll sideways. The divider only shows when there is scrolled content underneath.',
        'Rows that open in the `Table`: `renderExpandedRow` draws the detail in a row right below, as wide as the visible part of the table. `expandedKeys` controls which rows are open and `isRowExpandable` removes the button from a row.',
        'A sticky column picks up the color of where the table sits by itself: page, `Card`, `Modal`, `Drawer` or `Popover`. On any other surface, set `--enchase-table-cell-background-sticky`.',
        '`Timeline`, in `enchase/experimental/timeline`: title, time, description, icon and tone for each item, stacked or with the time in its own column.',
        '`CodeBlock`, in `enchase/experimental/code-block`: a bar with label and language, a copy button, line numbers and line wrapping. It brings no highlighter: you pass the code already colored in `children`.',
        'Examples page: the orders screen uses the sticky column, the row that opens and the `Timeline` in the order history.'
      ]
    },
    migration: {
      text: 'Nothing to change in what you already use: the two `Table` features only turn on when you ask for them. The `Timeline` and the `CodeBlock` are experimental: their API can change in a minor version, and the notes say so.',
      blocks: [
        { label: 'Sticky column and expanding row', code: "const columns: TableColumn<Order>[] = [\n  { key: 'id', header: 'Order', rowHeader: true, sticky: 'start' },\n  { key: 'customer', header: 'Customer' },\n  { key: 'total', header: 'Total', align: 'end' }\n]\n\n<Table\n  ariaLabel=\"Orders\"\n  columns={columns}\n  rows={orders}\n  getRowKey={(order) => order.id}\n  renderExpandedRow={(order) => <History order={order} />}\n/>" },
        { label: 'Timeline', code: "import { Timeline } from 'enchase/experimental/timeline'\n\nconst items = [\n  { value: 'created', title: 'Order created', time: 'November 27' },\n  { value: 'paid', title: 'Payment approved', time: 'November 27', tone: 'success' as const, current: true }\n]\n\n<Timeline ariaLabel=\"Order history\" items={items} />" }
      ]
    }
  },
  '0.31.0': {
    title: 'File upload and step by step',
    summary: 'Two more experimental components: the `FileUpload`, a field to choose files with drag and drop, and the `Stepper`, the indicator of a process in steps. Nothing that already existed changed.',
    groups: {
      novo: [
        '`FileUpload`, in `enchase/experimental/file-upload`: a drop area over the native file input, limits on type, size and count, and the list of files with a remove button. It chooses the files; sending them is up to your app.',
        '`Stepper`, in `enchase/experimental/stepper`: steps that are complete, current, to do and with an error, horizontal or vertical. With `onValueChange`, the complete steps become buttons to go back.',
        'In the `Stepper`, when the steps do not fit, the markers stay, along with the label of the current step and a line such as "Step 2 of 4", with no sideways scroll.',
        'Examples page: a fifth screen, the sign-up in steps, uses both components.'
      ]
    },
    migration: {
      text: 'Nothing to change in what you already use. Both components are experimental: their API can change in a minor version, and the notes say so.',
      blocks: [
        { label: 'File upload', code: "import { FileUpload } from 'enchase/experimental/file-upload'\n\n<FileUpload\n  label=\"Documents\"\n  name=\"documents\"\n  accept=\".pdf,.png,.jpg\"\n  maxSize={2_000_000}\n  multiple\n/>" },
        { label: 'Step by step', code: "import { Stepper } from 'enchase/experimental/stepper'\n\nconst steps = [\n  { value: 'company', label: 'Company' },\n  { value: 'documents', label: 'Documents' },\n  { value: 'review', label: 'Review' }\n]\n\n<Stepper ariaLabel=\"Sign-up steps\" steps={steps} value={step} onValueChange={setStep} />" }
      ]
    }
  },
  '0.30.0': {
    title: 'Date range and empty state',
    summary: 'Two new components, still experimental: the `DateRangePicker`, a range field with a single calendar, and the `EmptyState`, the block for when there is nothing to show. The `Table` gets a minimum width and the value types of the props are now exported. Nothing that already existed needs to change.',
    groups: {
      novo: [
        '`DateRangePicker`, in `enchase/experimental/date-range-picker`: two date fields and one calendar, with the range band, a preview on hover, typing in both fields and the same limits as the `DatePicker` (`min`, `max`, disabled days).',
        '`EmptyState`, in `enchase/experimental/empty-state`: title, description, icon and actions, in three sizes, centered or aligned to the start.',
        '`--enchase-table-element-min-width` on the `Table`: with it the table scrolls sideways instead of squeezing the columns.',
        '36 value types exported from `enchase`, such as `BadgeVariant`, `ButtonVariant`, `ModalSize`, `TabsItem` and `TableRowKey`.',
        'Examples page on this site: four ready screens to copy, in the five styles.'
      ],
      mudou: ['`Table`: the label of a sortable header no longer breaks in the middle of a word. It breaks only between words, and a word wider than the box makes the table scroll.'],
      corrigido: ['`Table`: a `VisuallyHidden` inside a table wider than its container no longer creates sideways scroll on the page.']
    },
    migration: {
      text: 'Nothing to change in what you already use. The two new components are experimental: their API can change in a minor version, and the notes say so.',
      blocks: [
        { label: 'Date range filter', code: "import { DateRangePicker } from 'enchase/experimental/date-range-picker'\n\nconst [period, setPeriod] = useState({ start: null, end: null })\n\n<DateRangePicker label=\"Period\" value={period} onValueChange={setPeriod} />" },
        { label: 'Empty state', code: "import { EmptyState } from 'enchase/experimental/empty-state'\nimport { Button } from 'enchase'\n\n<EmptyState\n  title=\"No orders match these filters\"\n  description=\"Change the search or the status to see other orders.\"\n  actions={<Button variant=\"outline\">Clear filters</Button>}\n/>" }
      ]
    }
  },
  '0.29.0': {
    title: 'One name for each state',
    summary: 'The end of the cleanup before 1.0: seven CSS hooks are renamed so the error state and the chosen option each have a single word, `Container` stops accepting `2xl` as a synonym of `xxl`, and the `Tabs` list hides its scrollbar. Something changes only for those who use these hooks or this value.',
    groups: {
      mudou: [
        'Error state: the hooks of `Checkbox`, `CheckboxGroup` and `RadioGroup` that ended in `-invalid` now end in `-error`, like those of the fields.',
        'Chosen option: the three `--enchase-select-option-*` hooks that ended in `-checked` now end in `-selected`, like those of the `Combobox`.',
        '`Container`: `maxWidth` no longer accepts `2xl`. Use `xxl`, which gives the same width. There is one rule: a breakpoint is written `xxl`, and a scale size (font, space, radius) is written `2xl`.'
      ],
      corrigido: [
        '`Tabs`: when the tabs do not fit, the list scrolls with no visible bar. On Windows with a mouse the bar made the list 10 px taller than the tabs.',
        '`Tabs`: the clicked tab comes fully into view, with room for the next one to show, as it already did from the keyboard.'
      ]
    },
    migration: {
      text: 'Only those who set one of the seven hooks in their own CSS or write `maxWidth="2xl"` are affected. A hook with the old name is ignored without an error, so search your CSS for `-invalid` and for `select-option` with `-checked`. The default values are the same.',
      blocks: [
        { label: 'Before', code: ':root {\n  --enchase-checkbox-box-border-color-invalid: crimson;\n  --enchase-checkbox-group-legend-color-invalid: crimson;\n  --enchase-radio-group-control-border-color-invalid: crimson;\n  --enchase-radio-group-legend-color-invalid: crimson;\n  --enchase-select-option-background-checked: lavender;\n  --enchase-select-option-color-checked: indigo;\n  --enchase-select-option-font-weight-checked: 600;\n}' },
        { label: 'After', code: ':root {\n  --enchase-checkbox-box-border-color-error: crimson;\n  --enchase-checkbox-group-legend-color-error: crimson;\n  --enchase-radio-group-control-border-color-error: crimson;\n  --enchase-radio-group-legend-color-error: crimson;\n  --enchase-select-option-background-selected: lavender;\n  --enchase-select-option-color-selected: indigo;\n  --enchase-select-option-font-weight-selected: 600;\n}' }
      ]
    }
  },
  '0.28.0': {
    title: 'Aligned prop names and Button with loading',
    summary: 'A cleanup before 1.0: four props are renamed so the library uses one name for each thing, the fields and the `SegmentedControl` now fit in narrow spaces, and `loading` on the `Button`, the initial focus of dialogs and the fixed actions of the bar arrive. This version breaks: you need to change the names.',
    groups: {
      mudou: [
        '`Modal` and `ConfirmModal`: `isOpen` is now `open`, as in the `Drawer`, the `Menu` and the `Popover`.',
        '`Tooltip`: `position` is now `placement`, as in the `Menu` and the `Popover`. On the bubble, the `data-position` attribute became `data-placement`.',
        '`Menu` and `Popover`: `label` is now `ariaLabel`, as in the `Drawer`, the `Modal` and the `Tabs`. The `label` of each `Menu` item stays.',
        'Fields (`Input`, `Textarea`, `NumberInput`, `Select`, `Combobox` and `DatePicker`): the 200 px minimum width no longer goes past the width of the container. With room, the field measures the same as before.',
        '`SegmentedControl`: no longer breaks a label in the middle of a word. When the options do not fit, it scrolls sideways with no visible bar, and the chosen option comes fully into view.',
        '`Board` (experimental): with `sortable={false}`, the "Move to" menu no longer lists the column the card is already in, and the names in the menu come from the `label` of the column.'
      ],
      novo: [
        '`loading` and `loadingText` on the `Button`: shows a spinner, blocks the click and the form submit, and keeps the width of the button.',
        '`initialFocus` on `Modal`, `ConfirmModal` and `Drawer`: picks the element that gets focus on open. The `data-autofocus` attribute still works.',
        '`persistentActions` on `Navbar` and `Layout`: actions that stay in the bar at any screen width.',
        '`required` on the `CheckboxGroup` (at least one option checked) and the `xs` size on the `Avatar`.',
        '`Board` (experimental): `description` on each column and `renderEmpty` for the content of an empty column. Links and images inside the card no longer start the browser drag.'
      ]
    },
    migration: {
      text: 'Change the four names; the values and the behavior of the props are the same. TypeScript points out the `open` of `Modal` and `ConfirmModal` and the `ariaLabel` of `Menu`, which are required; the `position` of the `Tooltip` and the `label` of the `Popover` are optional, so search for them. If you select the `Tooltip` bubble by `data-position` in CSS or in a test, change it to `data-placement`.',
      blocks: [
        { label: 'Before', code: '<Modal isOpen={isOpen} onClose={close} title="Edit" />\n<Tooltip text="Help" position="bottom">...</Tooltip>\n<Menu label="Actions" items={items}>...</Menu>\n<Popover label="Details" content={content}>...</Popover>' },
        { label: 'After', code: '<Modal open={isOpen} onClose={close} title="Edit" />\n<Tooltip text="Help" placement="bottom">...</Tooltip>\n<Menu ariaLabel="Actions" items={items}>...</Menu>\n<Popover ariaLabel="Details" content={content}>...</Popover>' }
      ]
    }
  },
  '0.27.0': {
    title: 'Actions in the top bar of the Layout',
    summary: 'The `Layout` gets the `actions` prop, to put a login button or the avatar of whoever signed in in the top bar. Nothing that already existed changed.',
    groups: {
      novo: [
        '`actions` on the `Layout`: extra content in the top bar, before the theme button.',
        'With `navigation="sidebar"` it stays in the bar at any width. With `navigation="navbar"` it goes in the bar on wide screens and to the end of the mobile menu on narrow ones.',
        'The Suggestions page on this site already uses the prop: the GitHub login sits in the top bar.'
      ]
    },
    migration: {
      text: 'Nothing to change in what you already use. Without the prop, the HTML and the CSS are the same as in 0.26.0.',
      blocks: [
        { label: 'App.tsx', code: "import { ButtonLink, Layout } from 'enchase'\n\n<Layout\n  navigation=\"navbar\"\n  brand=\"Acme\"\n  navigationSections={sections}\n  actions={<ButtonLink href=\"/login\" size=\"sm\">Sign in</ButtonLink>}\n>\n  {children}\n</Layout>" }
      ]
    }
  },
  '0.26.0': {
    title: 'Board, the experimental Kanban board',
    summary: 'A new component, the `Board`: columns with cards that change place by dragging, from the keyboard or from a menu. It arrives as experimental, in `enchase/experimental/board`, and nothing that already existed changed.',
    groups: {
      novo: [
        '`Board`, in `enchase/experimental/board`: you give it the columns and the cards, and it reports each move once, on drop.',
        'Three ways to move: dragging (the whole card with a mouse, the handle on touch), the keyboard (space picks up, arrows move, Esc cancels) and the "Move to" menu on each card.',
        '`sortable={false}` leaves the order of each column to you, and `readOnly` shows the board with no handle or menu.',
        'The announcements for screen readers come out in Portuguese or English according to the language of the `UIProvider`, and the `labels` prop accepts other languages.'
      ]
    },
    migration: {
      text: 'Nothing to change in what you already use. Being experimental, the `Board` can change between minor versions, and every change is in the notes.',
      blocks: [
        { label: 'Board.tsx', code: "import { Board } from 'enchase/experimental/board'\n\n<Board\n  columns={columns}\n  items={cards}\n  getItemLabel={(card) => card.title}\n  renderCard={(card) => <span>{card.title}</span>}\n  onMove={({ item, to }) => save(item.id, to.columnId, to.index)}\n/>" }
      ]
    }
  },
  '0.25.1': {
    title: 'The brand color in the workbench style',
    summary: 'A fix in the `workbench` style: with a brand color, the primary container now follows the brand. Without a brand color, nothing changes.',
    groups: {
      corrigido: ['In `workbench` with `brand`, the primary container stayed in the blue of the style. The primary badge, the secondary button, the current navigation item and selected rows now come out in the brand color.']
    },
    migration: {
      text: 'Only those who use `workbench` with `brand` are affected. To keep the blue pair from before, pass both colors to the theme.',
      blocks: [
        { label: 'main.tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { workbench } from 'enchase/styles/workbench'\n\nconst theme = {\n  style: workbench,\n  brand: '#BE123C',\n  light: { colors: { primaryContainer: '#E6F4FF', onPrimaryContainer: '#0958D9' } },\n  dark: { colors: { primaryContainer: '#15325B', onPrimaryContainer: '#8DC5F8' } }\n}\n\n<ColorModeProvider theme={theme}>\n  <App />\n</ColorModeProvider>" }
      ]
    }
  },
  '0.25.0': {
    title: 'Material 2, the fifth style',
    summary: 'The new `material2` style gives the kit the look of the default Material UI theme: 4 px corners, uppercase buttons with elevation and fields with a floating label. It is optional: if you do not import the style, you keep the look you have.',
    groups: {
      novo: [
        '`material2` style, in `enchase/styles/material2`: close to the default theme of Material UI v5, light and dark, with the contrast that the library requires.',
        'With a brand color, the primary container of `material2` follows the brand.',
        'Ten new hooks, all with the previous value as the default: button case and minimum width, tab case and spacing, size of the pagination items, accordion background and shadow, navigation bar shadow and the track of the disabled switch.'
      ],
      mudou: ['A `ButtonLink` inside an element with `text-transform` no longer inherits the case of that element. The `Button` does not change.']
    },
    migration: {
      text: 'To use the new style, pass `material2` to the theme. It does not bundle Roboto: load the font in your app and pass it in `fonts`. If one of your `ButtonLink`s relied on the `text-transform` of the surrounding element, set `--enchase-button-text-transform` on that element.',
      blocks: [{ label: 'main.tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { material2 } from 'enchase/styles/material2'\n\n<ColorModeProvider theme={{ style: material2 }}>\n  <App />\n</ColorModeProvider>" }]
    }
  },
  '0.24.0': {
    title: 'Lapidado, the new default look',
    summary: 'Anyone who does not choose a style now gets Lapidado: neutral surfaces, precise borders and the brand color only where there is an action, a selection or focus. The previous look is still available, the same as it was, as the `material3` style.',
    groups: {
      novo: [
        '`material3` style, in `enchase/styles/material3`: the default look of 0.23, with the same theme as before.',
        'A hook of yours declared in `:root` beats the default style in any CSS order, also with the compact density.',
        'New hooks: `--enchase-table-header-background-sticky` and `--enchase-input-outline-padding-inline`.'
      ],
      mudou: [
        'With no `style`, the look is Lapidado, no longer Material 3: 10 px corners on controls and 16 px on cards, a 1 px border with a short shadow and slightly shorter controls.',
        'The field label sits on top by default (`stacked`). In `material3` it stays floating.'
      ],
      corrigido: [
        'Long text with no spaces in the help and error of fields wraps instead of widening the page.',
        'The label beside the field stays centered with it when it wraps onto two lines.',
        'In the shadcn style, the sticky header of the `Table` no longer shows the rows that scroll behind it.'
      ]
    },
    migration: {
      text: 'To keep the look of 0.23, pass the `material3` style to the theme. It is the only change.',
      blocks: [{ label: 'main.tsx', code: "import { ColorModeProvider } from 'enchase'\nimport { material3 } from 'enchase/styles/material3'\n\n<ColorModeProvider theme={{ style: material3 }}>\n  <App />\n</ColorModeProvider>" }]
    }
  },
  '0.23.0': {
    title: 'Your class beats the CSS of the library',
    summary: 'The CSS of Enchase now takes a fixed band of the cascade. A class of yours beats the rules of the library in any load order, with no cascade layer and no `!important`. It works for plain CSS, CSS Modules and styled-components.',
    groups: {
      novo: [
        'A class of yours beats the resting rule of the library, whether it comes before or after its CSS.',
        'A class that names a state, such as `.save:hover` or `.save:disabled`, beats the rule of the library for that state.',
        'A new guide, `STYLING.md`, says what beats what.'
      ],
      mudou: [
        'An element-only selector, such as `button` or `h1`, loses to every rule of the library. Before, it could win some.',
        'A rule of yours on an element state, such as `a:hover`, no longer changes the hover of the `Link` or the focus ring of navigation links.',
        '`styles.css` grows 4.5% in gzip (from 27.3 to 28.6 kB). No API was removed.'
      ]
    },
    migration: {
      text: 'If you changed a component with an element selector, switch to a class.',
      blocks: [
        { label: 'Before', code: 'button {\n  border-radius: 0;\n}' },
        { label: 'After', code: '.save {\n  border-radius: 0;\n}' }
      ]
    }
  },
  '0.22.0': {
    title: 'CSS per component',
    summary: 'You can now import only the CSS of the components you use, and the `Breadcrumbs` item is now named as in the other list components.',
    groups: {
      novo: [
        '`enchase/css/<name>.css` brings the CSS of a single component. The map `enchase/css/index.json` says which other files each one needs.',
        '`BreadcrumbItem` accepts `value`, like `TabsItem` and `AccordionItem`. The `id` still works until 1.0.',
        '`contrastChecks` is now exported from `enchase/theme`.'
      ]
    },
    migration: {
      text: 'Optional. Use the per-component files in place of `enchase/styles.css`, never both together.',
      blocks: [{ label: 'main.tsx', code: "import 'enchase/theme.css'\nimport 'enchase/css/icon.css'\nimport 'enchase/css/button.css'" }]
    }
  },
  '0.21.1': {
    title: 'Fix in the shadcn style',
    summary: 'A visual fix, with no change to the API.',
    groups: { corrigido: ['The label of the `SegmentedControl` now follows the shadcn style.'] }
  },
  '0.21.0': {
    title: 'Icon-only ButtonLink and ref on every component',
    summary: 'Four features asked for in everyday use. Nothing was removed or changed in behavior.',
    groups: {
      novo: [
        '`ButtonLink` accepts `iconOnly`, like the `Button`: a square for a single icon, named by `aria-label`.',
        '`SegmentedControl` gets a visible label with the `label` prop.',
        'Every component that draws an element accepts `ref`.',
        'In the `Combobox`, the first option that matches the text is already active while you type.'
      ],
      corrigido: ['The `padding` of the `Card` is no longer written inline: a class of yours now beats the prop.']
    }
  },
  '0.20.0': {
    title: 'Headless hooks on stable paths',
    summary: 'The five hooks with no interface leave the experimental path, and `enchase eject` becomes stable.',
    groups: {
      novo: [
        '`useTabs`, `useAccordion`, `usePagination`, `useSegmentedControl` and `useSlider` are exported from `enchase/headless/<name>`.',
        '`enchase eject` freezes the commands, the options and the format of `enchase.eject.json`.'
      ],
      mudou: ['The `enchase/experimental/*` paths keep working, with a deprecation notice in the editor, until 1.0.']
    },
    migration: {
      text: 'Change the import path. The hook is the same.',
      blocks: [
        { label: 'Before', code: "import { useTabs } from 'enchase/experimental/tabs'" },
        { label: 'After', code: "import { useTabs } from 'enchase/headless/tabs'" }
      ]
    }
  }
}
