# Versioning and deprecation

Enchase follows [semantic versioning](https://semver.org), with the rules below for what counts as the public API, for the versions before 1.0, for deprecations and for the support of React, browsers and Node. The [changelog](CHANGELOG.md) says what changed in each release, and the [migration guide](MIGRATION.md) says what to check when you upgrade.

## What is the public API

A change to any of these can break an app:

- the exports of every entry of the package (`enchase`, `enchase/theme`, `enchase/styles/<name>`, `enchase/locales`, `enchase/icons`, `enchase/headless/<name>`, `enchase/styles.css`, `enchase/styles.layer.css`, `enchase/theme.css`, `enchase/css/<name>.css` and `enchase/css/index.json`), with their types, and the `enchase` command;
- the css of each component: the names of the files of `enchase/css/` (the name of the component in kebab-case, as `button-link.css`), the format of `enchase/css/index.json` (`format: 1`, and for each component the `file`, the `needs`, the `files`, the `bytes` and the `gzip`) and that the files, all together, have the rules of `enchase/styles.css`, each file with its rules in the order they have there (a declaration can sit in another place inside a rule). A new file, or a new field, is a minor version; renaming or removing a file, changing what a field means or the format, or taking a rule out of a file, is a break;
- the props of the components, their types and what they do;
- the CSS hooks (`--enchase-<part>-<property>`) and their defaults, and the `data-slot` names of the parts, as [API.md](API.md) lists them;
- the theme: the tokens, the shape of `ThemeStyle` and what `createTheme`, `defineStyle` and `validateTheme` accept and return;
- the roles, names, states and keyboard behavior that [ACCESSIBILITY.md](ACCESSIBILITY.md) promises;
- the minimum versions of React, of the browsers and of Node in the [support matrix](README.md#support).

## What is not

- The DOM around a `data-slot`: an element can appear or go away, and the aim is that the DOM and the CSS render as before unless an option asks for something else, but that aim is not a promise.
- The CSS class names, which are generated.
- The code under `src/`, which is not an entry of the package.
- The `eject/` folder of the package: it is generated, and the `enchase eject` command is the way to read it.
- Anything experimental (see below), including the `experimental` section of a `Locale` (see below).

## Before 1.0

A minor version may break. The first bullet of the notes of every release says whether anything does ("No breaking change", or what breaks), the [migration guide](MIGRATION.md) has a page for the minor, and a patch never breaks.

A break that is on purpose is declared: `npm run check:api` compares every build with the last version on npm, and a removal, a change or a raised minimum in the stable API fails until `api-breaks.json` lists it and the first bullet of the notes cites it. [CONTRIBUTING.md](CONTRIBUTING.md) has the details.

## The cascade

Each rule of the library weighs more than an element selector. In `styles.css` a class of yours wins over the rules of the library that style the rest of a component, and a class that names a state wins over the library's rule for that state. An element selector of yours loses to every rule of the library. In `styles.layer.css` the rules of the library are in layers, so a rule of yours outside the layers wins over all of them. This is part of the contract of the package, and [STYLING.md](STYLING.md) says what it means for your CSS.

A change in the cascade is a change of behavior that the API check does not see: `npm run check:api` compares the types and the exports, not the weights. Such a change is listed in `api-breaks.json` under `behavior`, with its key and a note, and the first bullet of the notes of the release cites each key. The list is checked against those notes and against nothing else.

## From 1.0

- A **major** version is the only one that breaks the public API.
- A **minor** version adds: what is new is opt-in, and the DOM and the CSS of what already existed are as they were, except for a fix.
- A **patch** version fixes. A fix that changes what an app sees is still a patch when it restores the documented behavior, and the notes say what changed.

## Deprecation

From 1.0 an API is deprecated before it is removed:

- the release that deprecates it says so in its notes and names the replacement, and a development build warns in the console when that costs little;
- it keeps working for at least two minor versions;
- it is removed in a major version.

Before 1.0 the same steps apply when they can, but the removal can come in the next minor, with a note and a page in the migration guide.

## Names kept until 1.0

When a name is replaced by a more fitting one and the old one costs nothing to keep, both work until 1.0, the notes of the release that adds the new name say so, and the types do not flag the old one. Today there is one:

- `id` in the items of `Breadcrumbs` and in the `breadcrumbs` of `Layout`. The name is `value`, as in `Tabs`, `Accordion` and `SegmentedControl`. An item takes either, `value` wins when both are given, and an item with neither is keyed by its position in the trail: the type does not ask for a name. The page is the same with either name, and `id` is accepted until 1.0.

## Experimental

An entry under `enchase/experimental/*` is experimental: it may change or go away in a minor version, and the notes list every change. The path of an experimental entry says so, and it does not count for the three minor versions in a row without a break that 1.0 asks for.

A hook, a command or a component that was experimental is promoted when it has stayed the same for two minor versions in a row and is documented and tested: for a hook, its signature, [HEADLESS.md](HEADLESS.md) and a spec in real browsers that covers its focus and its pointer; for the `enchase eject` command, its interface (the commands and the options), the format of `enchase.eject.json` and the set of files that each component copies (`eject/index.json`); for a component, its props, the CSS hooks and the `data-slot` names it keeps, and what [ACCESSIBILITY.md](ACCESSIBILITY.md) promises for it. The notes of the release that promotes it say so, and say where it lives from then on.

The `experimental` section of a `Locale` (`ptBR.experimental.board`, `.codeBlock`, `.dateRangePicker`, `.fileUpload`, `.stepper` and `.tableColumnResize`) holds the texts of the experimental pieces that have texts of their own, and it follows the experimental rules piece by piece: the member `experimental` of `Locale` is stable, optional, and a locale without it is valid, but the keys of the section, the texts of each piece, the label types (`BoardLabels` and the like) and the English that each piece keeps as its fallback may change in a minor version, with the change in the notes, and a piece that goes away takes its key with it. `npm run check:api` reads the member `experimental` of `Locale` by its name and its optionality only, and never reports a change inside what it holds as a break of a stable entry; it reports it with the entry of the piece, where it never fails. The texts of a piece move from the section to `messages` when the piece is promoted, and the notes of that release say so. Until then, the library does not pick a language for these pieces from the `locale` string: a locale written by an app that has no `experimental` section keeps them in English, and the app spreads `ptBR.experimental` into its object to get the Portuguese texts.

`enchase/experimental/board` is experimental today, and it is a different kind from the aliases below: `Board` is a new component, not a deprecated path to something already stable. It is documented and tested like the rest of the library, but its props, its CSS hooks and its keyboard behavior may still change in a minor version, and the notes list every change. Promotion moves it into the main `enchase` entry point in a future release, once it has gone two minor versions in a row without a break; until then, `enchase/board` does not exist.

`enchase/experimental/empty-state` is experimental today for the same reason: `EmptyState` is a new component, documented and tested like the rest of the library, but its props, its CSS hooks and its `data-slot` names may still change in a minor version, and the notes list every change. It moves into the main `enchase` entry point under the same rule as `Board`; until then, `enchase/empty-state` does not exist.

`enchase/experimental/date-range-picker` is experimental in the same way: `DateRangePicker` is a new component, and its props, its CSS hooks (`--enchase-date-range-picker-*`), its keyboard behavior and the shape of its value may still change in a minor version, with every change in the notes. The calendar it shares with `DatePicker` changes nothing for the stable API: it only takes two internal props that add attributes to the days and to the grid, and a `DatePicker` renders and behaves as before. Promotion moves it into the main `enchase` entry point under the same rule as the `Board`; until then, `enchase/date-range-picker` does not exist.

`enchase/experimental/file-upload` is experimental in the same way: `FileUpload` is a new component, and its props, its CSS hooks (`--enchase-file-upload-*`), its `data-slot` names, the order in which it screens the files it receives (type, then size, then count) and the texts of its `labels` may still change in a minor version, with every change in the notes. It only chooses files and never sends them: the upload belongs to the app. Promotion moves it into the main `enchase` entry point under the same rule as the `Board`; until then, `enchase/file-upload` does not exist.

`enchase/experimental/stepper` is experimental in the same way: `Stepper` is a new component, and its props, its CSS hooks (`--enchase-stepper-*`), its `data-slot` names and the rule that hides its labels in a narrow container (each step needs `--enchase-stepper-step-min-width`) may still change in a minor version, with every change in the notes. Promotion moves it into the main `enchase` entry point under the same rule as the `Board`; until then, `enchase/stepper` does not exist.

`enchase/experimental/timeline` is experimental in the same way: `Timeline` is a new component, and its props, its CSS hooks (`--enchase-timeline-*`), its `data-slot` names and the width at which `layout="split"` turns into the stacked layout (30rem of the container) may still change in a minor version, with every change in the notes. It only presents events: it has no interaction, no state and no texts of its own. Promotion moves it into the main `enchase` entry point under the same rule as the `Board`; until then, `enchase/timeline` does not exist.

`enchase/experimental/code-block` is experimental in the same way: `CodeBlock` is a new component, and its props, its CSS hooks (`--enchase-code-block-*`, among them the colors of the tokens), its `data-slot` names, the convention of the `data-token` values that it colors (`keyword`, `string`, `comment`, `number`, `function`, `variable` and `punctuation`) and the texts of its `labels` may still change in a minor version, with every change in the notes. It has no syntax highlighter and never will in this entry: the highlighted listing comes from you. Promotion moves it into the main `enchase` entry point under the same rule as the `Board`; until then, `enchase/code-block` does not exist.

`enchase/experimental/tree` is experimental in the same way: `Tree` is a new component, and its props, its CSS hooks (`--enchase-tree-*`, and the hooks of the `Checkbox` that it reads for the box of `multiple`), its `data-slot` names, its keyboard behavior (the single Tab stop, the arrows, `*` and the typing), the rule of `cascade` (a parent is mixed while only some of its enabled descendants are marked, and joins the values when all of them are) and the choice of leaving a closed group out of the DOM may still change in a minor version, with every change in the notes. It does not load children on demand, drag, virtualize, edit labels, select a range or link items yet. Promotion moves it into the main `enchase` entry point under the same rule as the `Board`; until then, `enchase/tree` does not exist.

`enchase/experimental/table-column-resize` is experimental in the same way: `useTableColumnResize` is a new hook for the width of the columns of a `Table`, and its options (`resizable`, `minWidth` and `maxWidth` on a column, `widths`, `defaultWidths`, `onWidthsChange`, `labels`), what it returns (`columns`, `tableProps`, `widths` and `reset`), the `data-slot` of its handle (`table-resize-handle`), its CSS hooks (`--enchase-table-resize-handle-*`), its keyboard behavior (the step of 16 px and 64 px with Shift, and the keys that go to the limits and back to the automatic width) and the texts of its `labels` may still change in a minor version, with every change in the notes. It lives outside the `Table` on purpose, so that the stable `Table` does not weigh for those who do not resize columns: the `Table` only has `headerExtra` on a column, a place in the header cell after the header, which is part of the stable API and has no resize behavior of its own, and the hook fills it with the handle. Promotion keeps the hook in its own entry, since it is not a component: it moves out of `enchase/experimental/table-column-resize` into a stable entry under the same rule as the `Board`, and the notes of that release say where.

`enchase/experimental/table-virtual-rows` is experimental in the same way: `useTableVirtualRows` is a new hook that draws only the rows of a long `Table` that are in view, and its options (`estimatedRowHeight`, `overscan`, `enabled`, `ref`, `style` and `className`), what it returns (`tableProps`, `range` and `scrollToIndex`), the choice of the fixed table layout while it is on, the data attributes and CSS variables that it writes on the root (`data-virtual-rows`, `data-virtual-end`, `--table-virtual-before` and `--table-virtual-after`), the window that it draws without layout (the first 24 rows) and its default overscan may still change in a minor version, with every change in the notes. It lives outside the `Table` on purpose, so that the stable `Table` does not weigh for those who do not virtualize: the `Table` only has `rowCount`, `rowOffset` and `allRowKeys`, three small props that are part of the stable API, that also serve a page of rows that comes from the server and that have no virtualization of their own. Promotion keeps the hook in its own entry, since it is not a component: it moves out of `enchase/experimental/table-virtual-rows` into a stable entry under the same rule as the `Board`, and the notes of that release say where.

0.20 promoted both, because 0.18 and 0.19 had the same signatures, the same interface, the same format and the same files:

- The five hooks of [HEADLESS.md](HEADLESS.md) live in `enchase/headless/<name>`, and are part of the stable API. The old `enchase/experimental/<name>` paths are deprecated aliases of them: they keep working, the editor and `tsc` flag every import, and 1.0 removes them.
- `enchase eject` is stable. What is frozen is its interface (the commands and the options), the format of `enchase.eject.json` (`format: 1`) and that every component that `eject/index.json` lists is ejectable and compiles next to the package (`npm run test:eject`). What is not frozen is the layout of the folders and the files of a component, which is not public API: the set of files that was the same from 0.18 to 0.19 was the evidence for the promotion, and it is not a promise. A minor may move it, the notes say so, and `--diff` is how a copy meets the change ([EJECT.md](EJECT.md)).

## Which versions get fixes

Fixes, security ones included, go to the latest minor version, as a patch. There are no backports.

## React, browsers and Node

The [support matrix](README.md#support) lists the minimum versions. Raising a minimum is a breaking change: before 1.0 it comes in a minor, with a note, and from 1.0 it comes in a major.
