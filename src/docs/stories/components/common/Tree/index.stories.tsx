import { useState } from 'react'
import { Button, Flex, Icon } from 'enchase'
import { Tree } from 'enchase/experimental/tree'
import { categoryItems, defaultCascade, defaultSelectionMode, defaultSize, disabledItems, fileItems, longItems, permissionItems, selectionModes, sizes } from './defaultData.ts'

import type { Meta, StoryObj } from '@storybook/react-vite'
import type { TreeItem } from 'enchase/experimental/tree'
import type { CSSProperties } from 'react'

const noteStyle = { fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }

const FolderIcon = () => (
  <Icon size={20}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </Icon>
)

const FileIcon = () => (
  <Icon size={20}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
  </Icon>
)

const withIcons = (items: TreeItem[]): TreeItem[] => items.map((item) => ({ ...item, icon: item.children ? <FolderIcon /> : <FileIcon />, children: item.children ? withIcons(item.children) : undefined }))

const iconItems = withIcons(fileItems)

const labelOf = (items: TreeItem[], value: string): string | undefined => {
  for (const item of items) {
    if (item.value === value && typeof item.label === 'string') return item.label

    const found = item.children ? labelOf(item.children, value) : undefined

    if (found) return found
  }

  return undefined
}

const allFolders = (items: TreeItem[]): string[] => items.flatMap((item) => (item.children ? [item.value, ...allFolders(item.children)] : []))

const FileExplorerDemo = () => {
  const [opened, setOpened] = useState<string | undefined>()

  return (
    <div style={{ display: 'grid', gap: '0.75rem', maxInlineSize: '24rem' }}>
      <Tree ariaLabel="Project files" items={iconItems} defaultExpandedValues={['src']} onAction={setOpened} />
      <div style={noteStyle} role="status">
        {opened ? `Last action: ${labelOf(fileItems, opened)}` : 'Click a row or press Enter on it.'}
      </div>
    </div>
  )
}

const SingleDemo = () => {
  const [selected, setSelected] = useState<string[]>(['shoes'])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', maxInlineSize: '24rem' }}>
      <Tree ariaLabel="Categories" items={categoryItems} selectionMode="single" selectedValues={selected} onSelectedValuesChange={setSelected} defaultExpandedValues={['clothing']} />
      <div style={noteStyle} role="status">
        Selected: {selected.length > 0 ? labelOf(categoryItems, selected[0]) : 'nothing'}
      </div>
    </div>
  )
}

const MultipleDemo = () => {
  const [selected, setSelected] = useState<string[]>(['shirts', 'books'])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', maxInlineSize: '24rem' }}>
      <Tree ariaLabel="Categories" items={categoryItems} selectionMode="multiple" selectedValues={selected} onSelectedValuesChange={setSelected} defaultExpandedValues={['clothing']} />
      <div style={noteStyle} role="status">
        {selected.length} selected
      </div>
    </div>
  )
}

const CascadeDemo = () => {
  const [selected, setSelected] = useState<string[]>(['projects.read', 'projects.invite', 'billing.invoices'])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', maxInlineSize: '26rem' }}>
      <Tree ariaLabel="Permissions" items={permissionItems} selectionMode="multiple" cascade selectedValues={selected} onSelectedValuesChange={setSelected} defaultExpandedValues={['projects', 'projects.admin', 'billing']} />
      <div style={noteStyle} role="status">
        Values: {selected.join(', ') || 'none'}
      </div>
    </div>
  )
}

const ControlledDemo = () => {
  const [expanded, setExpanded] = useState<string[]>(['src'])
  const [selected, setSelected] = useState<string[]>(['src/index.ts'])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', maxInlineSize: '24rem' }}>
      <Flex gap="0.5rem" wrap>
        <Button variant="outline" size="sm" onClick={() => setExpanded(allFolders(fileItems))}>
          Open all
        </Button>
        <Button variant="outline" size="sm" onClick={() => setExpanded([])}>
          Close all
        </Button>
        <Button variant="outline" size="sm" onClick={() => setSelected([])}>
          Clear selection
        </Button>
      </Flex>
      <Tree ariaLabel="Project files" items={iconItems} selectionMode="single" expandedValues={expanded} onExpandedValuesChange={setExpanded} selectedValues={selected} onSelectedValuesChange={setSelected} />
      <div style={noteStyle} role="status">
        Open: {expanded.length}. Selected: {selected[0] ? labelOf(fileItems, selected[0]) : 'nothing'}.
      </div>
    </div>
  )
}

const meta = {
  title: 'Components/Tree',
  component: Tree,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A tree of items that open and close: folders and files, categories, permissions. It is experimental: import it from `enchase/experimental/tree`, and its props, hooks and `data-slot` names may change in a minor version. It follows the tree view pattern of the WAI-ARIA Authoring Practices: a `<ul role="tree">` with one `<li role="treeitem">` for each item, and an `<ul role="group">` with the children inside the item that is open (a closed group is not in the DOM, so a tree with thousands of closed items costs only its roots). Every item has `aria-level`, `aria-setsize` and `aria-posinset`, an item that opens has `aria-expanded`, and a disabled one has `aria-disabled`. The name of an item is its label alone, never the labels of its children. The chevron, the box and the icon are decorative (`aria-hidden`): the item already says its state, so the tree has no texts of its own. It has a single stop in the Tab order that moves with the focus: the first selected item that is visible, or else the first item. Arrow down and up go to the next and to the previous visible item, Home and End to the first and to the last one, and the arrow that points to the inside of the tree (right in left to right, left in right to left) opens a closed item and then goes to its first child, while the other one closes an open item and then goes to the parent. `*` opens every sibling of the focused item that opens, and typing letters or numbers goes to the next visible item whose text starts with what was typed (the characters add up for half a second; the text is `textValue` or a `label` that is a string). With `selectionMode="single"` the selected item has `aria-selected="true"` and the others `false`; with `multiple` each item shows a box and says `aria-checked` (`true`, `false` or `mixed`) and the root says `aria-multiselectable`; the two attributes are never mixed. The selection never follows the focus: only a click, Enter or Space selects. With `cascade`, marking an item that opens marks all its enabled descendants, a parent is `mixed` when only some of them are marked and it joins `selectedValues` when all of the enabled ones are. A disabled item takes the focus and can open and close, so its content stays reachable, but it never selects and never runs `onAction`; the `disabled` of an item covers its whole subtree, and a cascade never changes any of it. A click on the chevron only opens or closes: it never selects nor runs `onAction`. The group appears with a short fade and a small slide of 4 px (`transform` and `opacity` only, no animation of the height), the chevron turns, and with `prefers-reduced-motion` the slide and the turn go away. The indent of each level is `--enchase-tree-indent`, and the layout uses logical properties, so it mirrors in right to left. Not yet: loading the children asynchronously, drag and drop, virtualization, editing the label, range selection with Shift and the arrows, and items that are links. The component keeps items that did not change from rendering again when the focus moves or an item opens, as long as the `items` array keeps the same objects: build it once, outside the render or with `useMemo`. It accepts `ref`, which goes to the `<ul>`, and the attributes of the `<ul>`.'
      }
    }
  },
  args: {
    items: fileItems,
    defaultExpandedValues: ['src'],
    selectionMode: defaultSelectionMode,
    cascade: defaultCascade,
    size: defaultSize,
    ariaLabel: 'Project files'
  },
  argTypes: {
    items: {
      description:
        'The items, in the order they are drawn. Each one has a `value` (its identity, which the open and the selected values use: it must be unique in the whole tree, at any level, and an item that repeats a `value` is ignored by the logic), a `label` (text or elements), and optionally a `textValue` (the text that typing goes by, when the `label` is not a string), an `icon` (decorative, before the label), `disabled` (it covers the whole subtree, see `DisabledItems`) and `children`. An item with `children` (even an empty list) is an item that opens; without them it is a leaf. With no item the component draws nothing.',
      control: 'object',
      table: { type: { summary: '{ value: string; label: ReactNode; textValue?: string; icon?: ReactNode; disabled?: boolean; children?: TreeItem[] }[]' } }
    },
    expandedValues: {
      description: 'The `value` of every item that is open, when the app holds them. A value that belongs to no item, or to a leaf, is ignored. Pass `onExpandedValuesChange` as well, or the tree stays where it is.',
      control: false,
      table: { type: { summary: 'string[]' } }
    },
    defaultExpandedValues: {
      description: 'The items that are open at the start, for use without external control. The tree keeps its own state afterwards. Closing an item does not forget that its descendants were open.',
      control: 'object',
      table: { type: { summary: 'string[]' } }
    },
    onExpandedValuesChange: {
      description: 'Called with the new list of open values when the user opens or closes an item, with the chevron, a click, the arrows, Enter, Space or `*`.',
      control: false,
      table: { type: { summary: '(values: string[]) => void' } }
    },
    selectionMode: {
      description: '`none` is a tree of items to activate (see `onAction`), with no state of selection. `single` keeps at most one selected value and marks it with `aria-selected` and a highlight. `multiple` draws a box in every item and uses `aria-checked`, and the root says `aria-multiselectable`.',
      control: 'inline-radio',
      options: selectionModes,
      table: { defaultValue: { summary: `'${defaultSelectionMode}'` } }
    },
    selectedValues: {
      description: 'The selected values, when the app holds them. In `single` only the first one counts. In `multiple` it holds every marked item, parents included. Pass `onSelectedValuesChange` as well, or the selection stays where it is.',
      control: false,
      table: { type: { summary: 'string[]' } }
    },
    defaultSelectedValues: {
      description: 'The selected values at the start, for use without external control. The first selected item that is visible is also where the Tab stop starts.',
      control: 'object',
      table: { type: { summary: 'string[]' } }
    },
    onSelectedValuesChange: {
      description: 'Called with the new list of selected values when the user selects, or marks and unmarks, an item. It does not run when the item that is already the selected one is activated again in `single`, and never for a disabled item.',
      control: false,
      table: { type: { summary: '(values: string[]) => void' } }
    },
    cascade: {
      description:
        'Only with `selectionMode="multiple"`. Marking or unmarking an item that opens does the same to all its enabled descendants, at any depth. A parent is `mixed` while only some of its enabled descendants are marked, and it is in `selectedValues` when all of them are (a parent with no enabled descendant keeps its own mark). A disabled item, and everything below it, never changes by cascade and does not count for the state of its parents. Clicking a `mixed` parent marks everything under it.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultCascade) } }
    },
    onAction: {
      description: 'With `selectionMode="none"`, called with the `value` of an enabled item that is activated, by a click on the row or by Enter. An item that opens also opens or closes. It never runs for a disabled item, for the chevron, or in the other modes.',
      control: false,
      table: { type: { summary: '(value: string) => void' } }
    },
    size: {
      description: 'Size of the rows and of the text. Both are at least 24 px tall, and `compact` density makes them shorter, like the other lists.',
      control: 'inline-radio',
      options: sizes,
      table: { defaultValue: { summary: `'${defaultSize}'` } }
    },
    ariaLabel: {
      description: 'Name of the tree, which a screen reader says when it enters it. There is no default name: pass this, `aria-label` or `aria-labelledby`.',
      control: 'text'
    },
    className: {
      description:
        'Class of the root (`data-slot="tree"`). The parts are `tree-item` (the `<li>`, with `data-level`, and `data-expanded`, `data-selected`, `data-checked` (`true` or `mixed`) and `data-disabled` when they apply), `tree-row`, `tree-toggle` (the chevron), `tree-checkbox`, `tree-icon`, `tree-label` and `tree-group`.',
      control: 'text'
    },
    style: { control: false },
    ref: {
      description: 'Ref of the root `<ul>` (`data-slot="tree"`).',
      control: false
    }
  }
} satisfies Meta<typeof Tree>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const FileExplorer: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With no selection the tree is a list of things to activate: a click on a row, or Enter, runs `onAction` with the `value` and opens or closes the folder. The chevron only opens and closes. Tab into the tree, then use the arrows, Home, End, `*` and typing.' } }
  },
  render: () => <FileExplorerDemo />
}

export const SingleSelection: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `selectionMode="single"` the selected row has a highlight and a small rounded indicator near its start, and `aria-selected="true"`. Selecting a folder does not open it: the chevron and the arrows do that. Moving the focus never changes the selection.' } }
  },
  render: () => <SingleDemo />
}

export const MultipleSelection: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `selectionMode="multiple"` every item shows a box, drawn like the one of the `Checkbox` in every style, and Enter, Space or a click toggles it. Without `cascade` each item is independent: marking a folder marks nothing else.' } }
  },
  render: () => <MultipleDemo />
}

export const PermissionsCascade: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `cascade` a parent shows what is under it: `mixed` for some of its enabled descendants and marked for all of them, and it joins the values then. "Change the plan" is disabled, so no cascade marks it and the state of "Billing" ignores it.' } }
  },
  render: () => <CascadeDemo />
}

export const Controlled: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'The open items and the selected ones can be held by the app, with `expandedValues` and `selectedValues`, each with its `on...Change`. Here three buttons change them from outside.' } }
  },
  render: () => <ControlledDemo />
}

export const DisabledItems: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'A disabled item takes the focus and can open and close, so its content can still be read, but it never selects, never marks and never runs `onAction`. The `disabled` of an item covers its whole subtree: every item below it is disabled too, however deep, with `aria-disabled="true"`, `data-disabled` and the drawing of an unavailable item, because `aria-disabled` on a `treeitem` applies to the items inside it. Here the "Legal" branch is disabled as a whole.' } }
  },
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        <div style={noteStyle}>Single</div>
        <Tree ariaLabel="Pages, single" items={disabledItems} selectionMode="single" defaultExpandedValues={['legal', 'legal.privacy']} />
      </div>
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        <div style={noteStyle}>Multiple</div>
        <Tree ariaLabel="Pages, multiple" items={disabledItems} selectionMode="multiple" defaultSelectedValues={['archive']} defaultExpandedValues={['legal', 'legal.privacy']} />
      </div>
    </div>
  )
}

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))', alignItems: 'start' }}>
      {sizes.map((size) => (
        <div key={size} style={{ display: 'grid', gap: '0.5rem' }}>
          <div style={noteStyle}>Size {size}</div>
          <Tree size={size} ariaLabel={`Size ${size}`} items={iconItems} selectionMode="multiple" defaultExpandedValues={['src', 'src/components']} defaultSelectedValues={['src/index.ts']} />
        </div>
      ))}
    </div>
  )
}

export const LongLabels: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'A long label wraps, and a word that is too long breaks, so the tree never makes the page scroll sideways, even at 320 px. The chevron, the box and the icon stay at the first line.' } }
  },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: '100%' }}>
      <Tree ariaLabel="Documents" items={longItems} selectionMode="multiple" defaultExpandedValues={['docs']} defaultSelectedValues={['docs.short']} />
    </div>
  )
}

export const RightToLeft: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'With `dir="rtl"` the indent, the chevron and the box go to the other side with no change of props, and the left and the right arrows swap their jobs: the left one opens, the right one closes.' } }
  },
  render: () => (
    <div dir="rtl" style={{ maxInlineSize: '24rem' }}>
      <Tree ariaLabel="Project files" items={iconItems} selectionMode="single" defaultExpandedValues={['src', 'src/components']} defaultSelectedValues={['src/components/Card.tsx']} />
    </div>
  )
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The measures and the colors come from hooks named after the part and the property: `--enchase-tree-indent`, `--enchase-tree-row-min-height-md`, `--enchase-tree-row-radius`, `--enchase-tree-row-background-selected`, `--enchase-tree-row-color-selected`, `--enchase-tree-indicator-background`, `--enchase-tree-indicator-width`, `--enchase-tree-label-font-size-md`, `--enchase-tree-toggle-color` and `--enchase-tree-icon-color`. The box of `multiple` uses the hooks of the `Checkbox` (`--enchase-checkbox-box-size`, `-box-radius` and the colors), so a checkbox restyled with them is restyled here too. Here the indent is wider, the rows are taller and square, and the selected row is dark.'
      }
    }
  },
  render: () => (
    <div
      style={
        {
          '--enchase-tree-indent': '2rem',
          '--enchase-tree-row-min-height-md': '3rem',
          '--enchase-tree-row-radius': 'var(--enchase-radius-xs)',
          '--enchase-tree-row-background-selected': 'var(--enchase-color-text-primary)',
          '--enchase-tree-row-color-selected': 'var(--enchase-color-background)',
          '--enchase-tree-label-color-selected': 'var(--enchase-color-background)',
          '--enchase-tree-toggle-color-selected': 'var(--enchase-color-background)',
          '--enchase-tree-icon-color-selected': 'var(--enchase-color-background)',
          '--enchase-tree-indicator-background': 'var(--enchase-color-background)',
          '--enchase-tree-toggle-color': 'var(--enchase-color-text-primary)',
          '--enchase-tree-label-font-size-md': 'var(--enchase-font-size-lg)',
          maxInlineSize: '26rem'
        } as CSSProperties
      }
    >
      <Tree ariaLabel="Project files" items={iconItems} selectionMode="single" defaultExpandedValues={['src', 'src/components']} defaultSelectedValues={['src/components/Tree.tsx']} />
    </div>
  )
}
