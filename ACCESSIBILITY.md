# Accessibility

What Enchase tests, what it does not test, and the standard that it aims at, in one place. The claims are the ones that a test or a script backs, and each row names it.

## The standard

The target is WCAG 2.2 level AA. The library checks what its tokens and its tests cover, and it does not claim conformance or a certification: the accessibility of an app also depends on what the app writes (labels, headings, the order of the page, the contrast of its own colors), and an audit of the app is not replaced by this page.

## What is tested

| What | How | Where |
| --- | --- | --- |
| The rules of axe on every component | `vitest-axe` in jsdom, in 63 test files | `src/tests/axe.ts` and `src/tests/components/**`, run by `npm test` |
| The rules of axe on every story (380), light and dark, with the `enchase`, `material2`, `material3`, `shadcn` and `workbench` styles | `axe-core` with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` and `best-practice`. The rules of the whole document that a story cannot meet, and the findings that it accepts, are listed with a reason in the script | `scripts/auditStories.mjs` (`npm run test:stories-a11y`) and `.github/workflows/stories-a11y.yml` |
| Roles, names, states and keyboard of each pattern | specs of each component | `src/tests/components/**` in jsdom, and `src/tests-browser/components/**` in real browsers |
| The rule `region` of axe on a whole page, which the other audits switch off because they check one component alone: the `Layout` with the permanent sidebar, expanded and collapsed, and with the drawer open, and a bare permanent `Sidebar` next to a `main`, with nothing left outside a landmark (the permanent sidebar is itself the `navigation` landmark, so its header and footer are inside it) | `axe-core` on the `document` in real browsers | `src/tests-browser/components/layout/landmarks.spec.tsx` |
| Focus, `inert`, scroll lock, stacked Esc, the Tab trap and the focus that goes back to where it came from | real Chromium, Firefox and WebKit (Playwright) | `src/tests-browser/hooks/focusTrap.spec.tsx`, `src/tests-browser/hooks/focusTrapScroll.spec.tsx` and the specs of `Modal`, `Drawer`, `Popover`, `Menu`, `Sidebar` and `DatePicker` in `src/tests-browser/components/common/` |
| The contrast of the default palette, light and dark: 4.5:1 for text and 3:1 for the borders of the fields and for the focus ring. `createTheme` throws on an invalid color and `validateTheme` lists the pairs below the minimum | unit tests, including a sweep of hundreds of brand colors | `src/tests/styles/theme/contrast.test.ts`, `src/tests/styles/theme/brand.test.ts`, `src/tests/styles/theme/validateTheme.test.ts` and `src/tests/styles/presets/workbenchPalette.test.ts` |
| Interactive targets of at least 24 by 24 CSS pixels (WCAG 2.5.8), and 44 for the buttons that open or close a navigation | a guard on the CSS, and a measure in a real browser | `src/tests/styles/hitSizes.test.ts` and `src/tests-browser/platform/accessibility.spec.tsx` |
| The focus ring: its width and offset come from the theme, and it is not cut when the focus scrolls to a control | guards on the CSS, and real browsers | `src/tests/styles/focusAndBorder.test.ts`, `src/tests/styles/focusRingMargin.test.ts` and the `focusScroll` specs in `src/tests-browser/components/common/` |
| `prefers-reduced-motion`: the movement goes away and the fade stays | real browsers, and hydration with the preference on | `src/tests-browser/platform/accessibility.spec.tsx`, `src/tests/hydration/reducedMotion.test.tsx` and `src/tests/styles/motionVariables.test.ts` |
| Right to left: the layout mirrors with `dir="rtl"` and does not otherwise | real browsers, and the published CSS | `src/tests-browser/platform/accessibility.spec.tsx`, `src/tests-browser/platform/rtlDist.spec.tsx` and `scripts/checkPackage.mjs` |
| The headless hooks: the roles, the states and the keyboard that each one gives (the markup and the names are yours) | jsdom with axe on a bare shell of each hook, and real browsers for the focus, the keyboard, the pointer and right to left | `src/tests/components/common/Tabs/useTabs.test.tsx` and the `use*.spec.tsx` files in `src/tests-browser/components/common/*/` |
| Server rendering and hydration without errors | 6 environment variants (width, saved theme, dark system and reduced motion), and a Next 15 app that imports the components in a Server Component | `src/tests/hydration/` and `scripts/testNext.mjs` (`npm run test:next`) |

The real-browser suite runs on the latest Chromium, Firefox and WebKit of Playwright, on Linux. A few specs are skipped in an engine where the platform cannot run them.

## What is not tested

- **The speech of screen readers.** Nothing was tested with NVDA, JAWS or VoiceOver: the roles, the names and the states are tested, and what a screen reader says about them is not. The project does not run these tests, and no version promises them, 1.0 included. A script for whoever wants to run them is in the section "A script for screen reader tests", below, and what you hear is welcome as an issue.
- **Safari and iOS themselves.** WebKit on Linux stands in for them, and a manual review in real Safari is still needed. Edge is not tested apart from Chromium.
- **Windows high contrast (`forced-colors`).** A few rules exist, for the navbar, the segmented control and the textarea, and the mode is not tested in a real browser.
- **Zoom and reflow.** The layout is tested at the widths of the breakpoints, and not at 400% of zoom.
- **Voice control, switch devices and magnifiers.**
- **The contrast of a custom theme written in `hsl()`, `oklch()` or `oklab()`.** Those formats are not measured, and the warning says how many pairs went unchecked.
- **Manual audits and tests with people.**

## What the virtual rows take away

`useTableVirtualRows` (`enchase/experimental/table-virtual-rows`) keeps only the rows in view in the DOM, and the table says what it can: `aria-rowcount` is the number of rows of the whole set plus the header, and each row has the `aria-rowindex` of its place in the set, so a screen reader says "row 7,001 of 10,001" even though the rows around it are not there. Some things only work for the rows that are drawn, and no attribute can bring the rest back:

- **The search of the browser (Ctrl+F)** only finds the text of the rows that are drawn.
- **A screen reader in browse mode** only walks the rows that are drawn: it can say that the table has 10,001 rows, and it cannot read the ones that are not in the DOM.
- **Tab** only passes through the controls of the rows that are drawn. When a control that has the focus leaves the window, the focus goes to the root of the table, which can take it by code, and it does not go back to the row by itself when the row is drawn again. The next Tab then goes to the first control that is drawn, which is in the margin above the rows in view, so the browser scrolls back to it.
- **Printing** only prints the window.
- **The height of an element** has a limit in the browsers, at about 17 million pixels in Firefox and 33 million in Chromium and Safari, which is some 400,000 and 800,000 rows of 40 px.

When these limits matter, use the pagination, with `rowCount`, `rowOffset` and `allRowKeys`, which keeps the whole set honest for a screen reader and puts every row of the page in the DOM.

## A script for screen reader tests

The project has not run this script and does not plan to. It is here for whoever wants to test a component with a screen reader and report what was said, and it is not a criterion for any version. The README keeps saying that nothing was tested.

### How

Open each story in the [Storybook](https://enchase-docs.othiagosilva.com.br/) (`iframe.html?id=<story>` shows only the story), and test in these combinations:

| Screen reader | System and browser |
| --- | --- |
| NVDA | Windows, with Firefox and with Chrome |
| JAWS | Windows, with Chrome |
| VoiceOver | macOS, with Safari |
| VoiceOver | iOS, with Safari |

For each line of the script, do the step with the keyboard (on iOS, with the swipe and double tap gestures) and listen to what is said about the name, the role, the state, the position in a set when there is one, and the change that the step causes. What the column "Listen for" lists is what the markup says, which the jsdom tests and axe already check: the test is about what each reader does with it. What differs, or is not announced, is an issue of its own, with the component, the reader and its version, the browser, the system and the words that were said.

### The script

| Component | Stories | Do | Listen for |
| --- | --- | --- | --- |
| Tabs | `components-tabs--playground` | Tab into the list, then ← and →, then Tab again. | The name of the list; each tab as a tab, with its name, selected or not, and its position; the panel when the focus enters it. |
| Accordion | `components-accordion--playground` | Tab to a header, Enter, then ↓ and ↑ between headers. | The header as a button, with the level of its heading, expanded or collapsed; the content after it opens. |
| SegmentedControl | `components-segmentedcontrol--playground`, `components-segmentedcontrol--multiple` | Tab in, then ← and →. In the multiple story, Space on each button. | The name of the group; each option as a radio button, checked or not, or as a toggle button, pressed or not. |
| RadioGroup | `components-radiogroup--playground`, `components-radiogroup--with-error` | Tab in, then the arrows. | The name of the group; each radio button with its state and position; the error. |
| Checkbox and CheckboxGroup | `components-checkbox--with-error`, `components-checkboxgroup--with-error` | Tab in, then Space. | The name; checked or not; the name of the group; the error when it is invalid. |
| Switch | `components-switch--playground` | Tab in, then Space. | The name; the role of switch; on or off. |
| Slider | `components-slider--playground` | Tab to the thumb, then ←, →, Home, End and PageUp. | The name; the value with its minimum and maximum, or the formatted text; the new value after every key. |
| NumberInput | `components-numberinput--playground`, `components-numberinput--with-error` | Type a number, then ↑ and ↓, then the step buttons. | A spin button with its value, minimum and maximum; the names of the step buttons; the new value after a step; the error. |
| Select | `components-select--playground`, `components-select--with-error` | Open the list and move through the options. | The label; the selected value; the options; the error. |
| Combobox | `components-combobox--playground`, `components-combobox--multiple`, `components-combobox--with-descriptions`, `components-combobox--with-groups` | Type to filter (the first match becomes the active option as soon as it appears), then ↓, Enter and Esc. | A combobox, expanded or collapsed; the option that is active; the options that are selected; the number of results or that there are none; for an option that has a description, the name, which is its content, the label followed by the description; for options that have a group, the name of the group when the active option enters it. |
| DatePicker | `components-datepicker--playground` | Open the calendar, move with the arrows and with PageUp and PageDown, choose a day. | The dialog and its name; the grid; each day with its state (selected, today, unavailable); the month announced when it changes; the focus coming back. |
| Menu | `components-menu--playground` | Open with Enter or ↓, move, choose an item, then open again and press Esc. | The button that opens it, expanded with a popup; each item with its name; the focus coming back to the button. |
| Popover | `components-popover--playground` | Open it, Tab inside, then Esc. | The trigger as expanded or collapsed; the content; the focus coming back. |
| Modal and ConfirmModal | `components-modal--playground`, `components-confirmmodal--playground` | Open it, Tab around, then Esc. | The dialog (or alert dialog) with its name; its description read when it opens; the focus staying inside, and coming back. |
| Drawer | `components-drawer--playground` | Open it, Tab around, then Esc. | The dialog and its name; the focus staying inside, and coming back. |
| Tooltip | `components-tooltip--playground` | Focus the trigger. | The text of the tooltip, read as the description of the trigger. |
| Pagination | `components-pagination--playground` | Tab through the buttons and press one. | The navigation landmark and its name; each page button; the current page; the previous or the next button as unavailable at the ends. |
| Breadcrumbs | `components-breadcrumbs--playground`, `components-breadcrumbs--collapsed` | Tab through the links. | The navigation landmark; the links; the current page; the button that shows the whole path when it is collapsed. |
| Navbar | `components-navbar--playground` | In a narrow window, Tab to the menu button and open it. | The navigation landmarks and their names; the current item; the menu button, expanded or collapsed. |
| Table | `components-table--sortable`, `components-table--selectable`, `components-table--loading`, `components-table--expandable-rows`, `components-table--with-header-extra`, `components-table--pages-from-the-server`, `components-table--virtual-rows`, `components-table--virtual-rows-with-selection` | Move through the cells, activate a sortable header, select a row, open and close the detail of a row, use the filter button in a header, change the page and use the select all box of the whole set, and scroll a table that draws only the rows in view, with the keyboard and the mouse wheel. | The name of the table; the column header read with each cell; the direction of the sort; the rows that are selected; whether a row is open, and the name of its button with the row header; that it is busy; the column header with a button after it still read as the header alone; with `rowCount`, the position of the row and the size of the set ("row 22 of 101", the header counted as row 1), a detail row with the number of its row, and the select all box of the whole set; with `useTableVirtualRows` the same count and indexes for rows that are not in the DOM, and the focus of a control that leaves the window going to the root of the table, which is focusable by code and does not give the focus back to the row. What the window takes away is under "What the virtual rows take away". |
| Alert and Toast | `components-alert--playground`, `components-toast--playground` | Show an alert, then a toast. | The message announced when it appears, without the focus moving; the name of the close button. |
| Input and Textarea | `components-input--with-error`, `components-textarea--with-error` | Tab in and type. | The label; the helper text as the description; the field as invalid; the error announced. |
| Progress and Loading | `components-progress--with-value`, `components-loading--playground` | Reach them with the reading cursor. | The progress bar with its value; the loading status announced. |

## Reporting a problem

Open an [issue](https://github.com/thiagopedro99/enchase/issues) with the component, the browser, the assistive technology and what you expected. A fix is a patch of the latest minor version, listed under Fixes in the release notes.
