import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { act, fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'
import { createRef, useState } from 'react'

import { Tree } from '@components/common/Tree/index.tsx'

import type { TreeItem } from '@components/common/Tree/types.ts'

const files: TreeItem[] = [
  {
    value: 'src',
    label: 'src',
    children: [
      { value: 'components', label: 'components', children: [{ value: 'button', label: 'Button.tsx' }, { value: 'card', label: 'Card.tsx' }] },
      { value: 'index', label: 'index.ts' }
    ]
  },
  { value: 'docs', label: 'docs', children: [{ value: 'guide', label: 'guide.md' }] },
  { value: 'readme', label: 'README.md' }
]

const permissions: TreeItem[] = [
  {
    value: 'projects',
    label: 'Projects',
    children: [
      { value: 'read', label: 'Read' },
      { value: 'write', label: 'Write' },
      { value: 'admin', label: 'Admin', children: [{ value: 'invite', label: 'Invite' }, { value: 'remove', label: 'Remove' }] }
    ]
  },
  { value: 'billing', label: 'Billing', children: [{ value: 'invoices', label: 'Invoices' }, { value: 'plans', label: 'Plans', disabled: true }] },
  { value: 'audit', label: 'Audit' }
]

const item = (name: string) => screen.getByRole('treeitem', { name })

const names = () => screen.queryAllByRole('treeitem').map((node) => node.getAttribute('aria-labelledby') && document.getElementById(node.getAttribute('aria-labelledby') as string)?.textContent)

const slotsOf = (container: HTMLElement, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]

describe('Tree structure and roles', () => {
  it('is a tree with one treeitem for each visible item, in order, named by its label', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" />)

    expect(screen.getByRole('tree', { name: 'Files' }).tagName).toBe('UL')
    expect(names()).toEqual(['src', 'docs', 'README.md'])
    expect(screen.getAllByRole('treeitem').every((node) => node.tagName === 'LI')).toBe(true)
  })

  it('names each item by its own label alone, never by the labels of its children', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />)

    expect(screen.getByRole('treeitem', { name: 'src' })).toBeInTheDocument()
    expect(screen.getByRole('treeitem', { name: 'components' })).toBeInTheDocument()
  })

  it('draws nothing for an empty list of items', () => {
    const { container } = renderWithProviders(<Tree items={[]} ariaLabel="Files" />)

    expect(slotsOf(container, 'tree')).toHaveLength(0)
    expect(screen.queryByRole('tree')).not.toBeInTheDocument()
  })

  it('gives every item its level, its set size and its position, and expansion only to the items that open', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />)

    expect(item('src')).toHaveAttribute('aria-level', '1')
    expect(item('src')).toHaveAttribute('aria-setsize', '3')
    expect(item('src')).toHaveAttribute('aria-posinset', '1')
    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('components')).toHaveAttribute('aria-level', '2')
    expect(item('components')).toHaveAttribute('aria-setsize', '2')
    expect(item('components')).toHaveAttribute('aria-posinset', '1')
    expect(item('Card.tsx')).toHaveAttribute('aria-level', '3')
    expect(item('Card.tsx')).toHaveAttribute('aria-setsize', '2')
    expect(item('Card.tsx')).toHaveAttribute('aria-posinset', '2')
    expect(item('Card.tsx')).not.toHaveAttribute('aria-expanded')
    expect(item('README.md')).not.toHaveAttribute('aria-expanded')
    expect(item('docs')).toHaveAttribute('aria-expanded', 'false')
  })

  it('puts the children of an open item in a group inside it, and leaves a closed group out of the DOM', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />)

    const group = within(item('src')).getByRole('group')

    expect(group.tagName).toBe('UL')
    expect(group.parentElement).toBe(item('src'))
    expect(within(group).getAllByRole('treeitem', { hidden: true }).length).toBeGreaterThan(0)
    expect(within(item('docs')).queryByRole('group')).not.toBeInTheDocument()
  })

  it('opens an item with empty children without drawing a group', () => {
    renderWithProviders(<Tree items={[{ value: 'empty', label: 'Empty', children: [] }]} ariaLabel="Files" defaultExpandedValues={['empty']} />)

    expect(item('Empty')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
  })

  it('marks a disabled item with aria-disabled and nothing else', () => {
    renderWithProviders(<Tree items={[{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B' }]} ariaLabel="Files" />)

    expect(item('A')).toHaveAttribute('aria-disabled', 'true')
    expect(item('B')).not.toHaveAttribute('aria-disabled')
  })

  it('hides the chevron, the box and the icon from assistive technology', () => {
    const { container } = renderWithProviders(<Tree items={[{ value: 'a', label: 'A', icon: <svg data-testid="icon" />, children: [{ value: 'b', label: 'B' }] }]} ariaLabel="Files" selectionMode="multiple" />)

    for (const name of ['tree-toggle', 'tree-checkbox', 'tree-icon']) expect(slotsOf(container, name)[0]).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws the slots of every part, with the data attributes of the state', () => {
    const { container } = renderWithProviders(<Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" cascade defaultSelectedValues={['audit']} defaultExpandedValues={['billing']} />)

    for (const name of ['tree', 'tree-item', 'tree-row', 'tree-toggle', 'tree-checkbox', 'tree-label', 'tree-group']) expect(slotsOf(container, name).length, name).toBeGreaterThan(0)

    expect(item('Audit')).toHaveAttribute('data-level', '1')
    expect(item('Audit')).toHaveAttribute('data-checked', 'true')
    expect(item('Billing')).toHaveAttribute('data-expanded', '')
    expect(item('Plans')).toHaveAttribute('data-disabled', '')
    expect(item('Projects')).not.toHaveAttribute('data-checked')
    expect(item('Projects')).not.toHaveAttribute('data-expanded')
  })

  it('keeps the class, the style, the handlers and the ref of the root, and its own attributes', () => {
    const ref = createRef<HTMLUListElement>()
    const onClick = vi.fn()

    renderWithProviders(<Tree ref={ref} items={files} ariaLabel="Files" className="mine" style={{ maxInlineSize: '20rem' }} data-testid="tree" onClick={onClick} id="files" />)

    expect(ref.current).toBe(screen.getByTestId('tree'))
    expect(ref.current).toHaveClass('mine')
    expect(ref.current).toHaveStyle({ maxInlineSize: '20rem' })
    expect(ref.current).toHaveAttribute('id', 'files')
    expect(ref.current).toHaveAttribute('data-slot', 'tree')
    expect(ref.current).toHaveAttribute('role', 'tree')
  })

  it('takes the name from aria-label or aria-labelledby as well', () => {
    renderWithProviders(
      <>
        <span id="title">Project files</span>
        <Tree items={files} aria-labelledby="title" />
      </>
    )

    expect(screen.getByRole('tree', { name: 'Project files' })).toBeInTheDocument()
  })

  it('has no name of its own when none is given', () => {
    renderWithProviders(<Tree items={files} />)

    expect(screen.getByRole('tree')).not.toHaveAttribute('aria-label')
  })

  it('takes the size as a data attribute, md by default', () => {
    const { rerender } = renderWithProviders(<Tree items={files} ariaLabel="Files" />)

    expect(screen.getByRole('tree')).toHaveAttribute('data-size', 'md')

    rerender(<Tree items={files} ariaLabel="Files" size="sm" />)

    expect(screen.getByRole('tree')).toHaveAttribute('data-size', 'sm')
  })

  it('renders an icon only when it has one', () => {
    const { container } = renderWithProviders(<Tree items={[{ value: 'a', label: 'A', icon: <svg /> }, { value: 'b', label: 'B', icon: '' }, { value: 'c', label: 'C', icon: 0 }]} ariaLabel="Files" />)

    expect(slotsOf(container, 'tree-icon')).toHaveLength(2)
  })

  it('has no accessibility violations in any mode', async () => {
    const { container } = renderWithProviders(
      <>
        <Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} onAction={vi.fn()} />
        <Tree items={files} ariaLabel="Single" selectionMode="single" defaultSelectedValues={['index']} defaultExpandedValues={['src']} />
        <Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" cascade defaultSelectedValues={['read', 'invoices']} defaultExpandedValues={['projects', 'billing']} />
        <Tree items={permissions} ariaLabel="Small" size="sm" selectionMode="multiple" defaultExpandedValues={['billing']} />
      </>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Tree expansion', () => {
  it('opens and closes an item with a click on its chevron, without calling onAction or selecting', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onSelectedValuesChange = vi.fn()
    const { container } = renderWithProviders(<Tree items={files} ariaLabel="Files" onAction={onAction} />)

    await user.click(slotsOf(container, 'tree-toggle')[0])

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('treeitem', { name: 'index.ts' })).toBeInTheDocument()

    await user.click(slotsOf(container, 'tree-toggle')[0])

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(onAction).not.toHaveBeenCalled()
    expect(onSelectedValuesChange).not.toHaveBeenCalled()
  })

  it('never selects with a click on the chevron, in any selection mode', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()
    const { container } = renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="multiple" onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(slotsOf(container, 'tree-toggle')[0])

    expect(onSelectedValuesChange).not.toHaveBeenCalled()
    expect(item('src')).toHaveAttribute('aria-checked', 'false')
  })

  it('reports the open values, and works controlled', async () => {
    const user = userEvent.setup()
    const onExpandedValuesChange = vi.fn()
    const { rerender } = renderWithProviders(<Tree items={files} ariaLabel="Files" expandedValues={[]} onExpandedValuesChange={onExpandedValuesChange} />)

    await user.click(item('src'))
    await user.keyboard('{ArrowRight}')

    expect(onExpandedValuesChange).toHaveBeenLastCalledWith(['src'])
    expect(item('src')).toHaveAttribute('aria-expanded', 'false')

    rerender(<Tree items={files} ariaLabel="Files" expandedValues={['src', 'docs']} onExpandedValuesChange={onExpandedValuesChange} />)

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('docs')).toHaveAttribute('aria-expanded', 'true')
  })

  it('starts with the default open values and keeps its own state afterwards', async () => {
    const user = userEvent.setup()
    const onExpandedValuesChange = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['docs']} onExpandedValuesChange={onExpandedValuesChange} />)

    expect(item('docs')).toHaveAttribute('aria-expanded', 'true')

    await user.click(item('docs'))

    expect(item('docs')).toHaveAttribute('aria-expanded', 'false')
    expect(onExpandedValuesChange).toHaveBeenCalledWith([])
  })

  it('ignores an open value that belongs to no item or to a leaf', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['ghost', 'readme']} />)

    expect(item('README.md')).not.toHaveAttribute('aria-expanded')
    expect(names()).toEqual(['src', 'docs', 'README.md'])
  })

  it('keeps the open state of a descendant while its ancestor is closed', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />)

    await user.click(item('src'))
    await user.keyboard('{ArrowLeft}')
    await user.keyboard('{ArrowRight}')

    expect(item('components')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('treeitem', { name: 'Button.tsx' })).toBeInTheDocument()
  })
})

describe('Tree keyboard', () => {
  it('has a single tab stop, the first item, and moves it with the focus', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <>
        <button type="button">Before</button>
        <Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />
        <button type="button">After</button>
      </>
    )

    const tabbable = () => screen.getAllByRole('treeitem').filter((node) => node.tabIndex === 0)

    expect(tabbable()).toEqual([item('src')])

    await user.tab()
    await user.tab()

    expect(item('src')).toHaveFocus()

    await user.keyboard('{ArrowDown}')

    expect(item('components')).toHaveFocus()
    expect(tabbable()).toEqual([item('components')])

    await user.tab()

    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()

    await user.tab({ shift: true })

    expect(item('components')).toHaveFocus()
  })

  it('moves to the next and the previous visible item with the down and up arrows, without wrapping', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />)

    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')

    expect(item('docs')).toHaveFocus()

    await user.keyboard('{ArrowDown}{ArrowDown}')

    expect(item('README.md')).toHaveFocus()

    await user.keyboard('{ArrowUp}{ArrowUp}')

    expect(item('index.ts')).toHaveFocus()

    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}')

    expect(item('src')).toHaveFocus()
  })

  it('goes to the first and the last visible item with Home and End', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />)

    await user.tab()
    await user.keyboard('{End}')

    expect(item('README.md')).toHaveFocus()

    await user.keyboard('{Home}')

    expect(item('src')).toHaveFocus()
  })

  it('opens a closed item with the right arrow, then goes to its first child, and does nothing on a leaf', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" />)

    await user.tab()
    await user.keyboard('{ArrowRight}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('src')).toHaveFocus()

    await user.keyboard('{ArrowRight}')

    expect(item('components')).toHaveFocus()

    await user.keyboard('{ArrowDown}{ArrowRight}')

    expect(item('index.ts')).toHaveFocus()
  })

  it('closes an open item with the left arrow, then goes to its parent, and does nothing on a root', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />)

    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}')

    expect(item('Button.tsx')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')

    expect(item('components')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')

    expect(item('components')).toHaveAttribute('aria-expanded', 'false')
    expect(item('components')).toHaveFocus()

    await user.keyboard('{ArrowLeft}{ArrowLeft}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(item('src')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')

    expect(item('src')).toHaveFocus()
  })

  it('swaps the left and the right arrows in a right to left tree', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" style={{ direction: 'rtl' }} />)

    await user.tab()
    await user.keyboard('{ArrowRight}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')

    await user.keyboard('{ArrowLeft}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{ArrowLeft}')

    expect(item('components')).toHaveFocus()

    await user.keyboard('{ArrowRight}')

    expect(item('src')).toHaveFocus()

    await user.keyboard('{ArrowRight}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens every sibling that opens with the asterisk, at the level of the focused item', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" />)

    await user.tab()
    await user.keyboard('*')

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('docs')).toHaveAttribute('aria-expanded', 'true')
    expect(item('src')).toHaveFocus()
    expect(screen.queryByRole('treeitem', { name: 'Button.tsx' })).not.toBeInTheDocument()

    await user.keyboard('{ArrowDown}*')

    expect(item('components')).toHaveAttribute('aria-expanded', 'true')
  })

  it('goes to the next visible item that starts with what was typed, then wraps around', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />)

    await user.tab()
    await user.keyboard('d')

    expect(item('docs')).toHaveFocus()

    act(() => {
      vi.advanceTimersByTime(600)
    })

    await user.keyboard('i')

    expect(item('index.ts')).toHaveFocus()

    act(() => {
      vi.advanceTimersByTime(600)
    })

    await user.keyboard('s')

    expect(item('src')).toHaveFocus()

    vi.useRealTimers()
  })

  it('accumulates what is typed for half a second, and starts again after it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    renderWithProviders(<Tree items={[{ value: 'a1', label: 'Alpha' }, { value: 'a2', label: 'Almond' }, { value: 'b', label: 'Beta' }]} ariaLabel="Files" />)

    await user.tab()
    await user.keyboard('alm')

    expect(item('Almond')).toHaveFocus()

    act(() => {
      vi.advanceTimersByTime(600)
    })

    await user.keyboard('b')

    expect(item('Beta')).toHaveFocus()

    act(() => {
      vi.advanceTimersByTime(600)
    })

    await user.keyboard('a')

    expect(item('Alpha')).toHaveFocus()

    vi.useRealTimers()
  })

  it('matches the text value when the label is not a string, and skips an item with neither', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <Tree
        items={[
          { value: 'x', label: <em>First</em> },
          { value: 'y', label: <strong>Second</strong>, textValue: 'Zebra' }
        ]}
        ariaLabel="Files"
      />
    )

    await user.tab()
    await user.keyboard('z')

    expect(screen.getByText('Second').closest('li')).toHaveFocus()

    await user.keyboard('f')

    expect(screen.getByText('Second').closest('li')).toHaveFocus()
  })

  it('does not take other symbols for typing, and leaves the keys with a modifier alone', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={[{ value: 'a', label: '-dash' }, { value: 'b', label: 'Beta' }]} ariaLabel="Files" />)

    await user.tab()
    await user.keyboard('{Control>}b{/Control}')

    expect(item('-dash')).toHaveFocus()

    await user.keyboard('-')

    expect(item('-dash')).toHaveFocus()
  })

  it('focuses a disabled item, opens and closes it, but never activates it', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={[{ value: 'locked', label: 'Locked', disabled: true, children: [{ value: 'inside', label: 'Inside' }] }]} ariaLabel="Files" onAction={onAction} />)

    await user.tab()

    expect(item('Locked')).toHaveFocus()

    await user.keyboard('{ArrowRight}')

    expect(item('Locked')).toHaveAttribute('aria-expanded', 'true')
    expect(item('Inside')).toBeInTheDocument()

    await user.keyboard('{Enter}')

    expect(item('Locked')).toHaveAttribute('aria-expanded', 'false')
    expect(onAction).not.toHaveBeenCalled()

    await user.keyboard('{ArrowRight}{ArrowRight}')

    expect(item('Inside')).toHaveFocus()
  })

  it('calls onAction with Enter and opens or closes the item that opens, in none mode', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" onAction={onAction} />)

    await user.tab()
    await user.keyboard('{Enter}')

    expect(onAction).toHaveBeenLastCalledWith('src')
    expect(item('src')).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Enter}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')

    await user.keyboard('{End}{Enter}')

    expect(onAction).toHaveBeenLastCalledWith('readme')
    expect(onAction).toHaveBeenCalledTimes(3)
  })

  it('opens and closes with Space in none mode, without calling onAction', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" onAction={onAction} />)

    await user.tab()
    await user.keyboard(' ')

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard(' ')

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(onAction).not.toHaveBeenCalled()
  })

  it('does not call onAction in the other modes', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" onAction={onAction} />)

    await user.tab()
    await user.keyboard('{Enter}')
    await user.click(item('docs'))

    expect(onAction).not.toHaveBeenCalled()
  })

  it('keeps a typed letter that nothing matches from moving the focus', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" />)

    await user.tab()
    await user.keyboard('q')

    expect(item('src')).toHaveFocus()
  })
})

describe('Tree single selection', () => {
  it('selects with a click on the row, and only the selected item says aria-selected true', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" onSelectedValuesChange={onSelectedValuesChange} />)

    expect(screen.getAllByRole('treeitem').every((node) => node.getAttribute('aria-selected') === 'false')).toBe(true)

    await user.click(item('docs'))

    expect(onSelectedValuesChange).toHaveBeenCalledWith(['docs'])
    expect(item('docs')).toHaveAttribute('aria-selected', 'true')
    expect(item('docs')).toHaveAttribute('data-selected', '')
    expect(item('src')).toHaveAttribute('aria-selected', 'false')
    expect(item('docs')).toHaveAttribute('aria-expanded', 'false')

    await user.click(item('README.md'))

    expect(item('docs')).toHaveAttribute('aria-selected', 'false')
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true')
  })

  it('selects with Enter and with Space, and never with the arrows', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" />)

    await user.tab()
    await user.keyboard('{ArrowDown}')

    expect(screen.queryAllByRole('treeitem', { selected: true })).toHaveLength(0)

    await user.keyboard('{Enter}')

    expect(item('docs')).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowDown} ')

    expect(item('README.md')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('treeitem', { selected: true })).toHaveLength(1)
  })

  it('keeps the item selected when it is activated again, and says nothing', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['docs']} onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(item('docs'))

    expect(item('docs')).toHaveAttribute('aria-selected', 'true')
    expect(onSelectedValuesChange).not.toHaveBeenCalled()
  })

  it('does not open or close an item that is selected, and the chevron does not select', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" />)

    await user.click(slotsOf(container, 'tree-toggle')[0])

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('src')).toHaveAttribute('aria-selected', 'false')

    await user.click(item('src'))

    expect(item('src')).toHaveAttribute('aria-selected', 'true')
    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
  })

  it('does not select a disabled item', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderWithProviders(<Tree items={[{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B' }]} ariaLabel="Files" selectionMode="single" onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(item('A'))
    await user.keyboard('{Enter} ')

    expect(onSelectedValuesChange).not.toHaveBeenCalled()
  })

  it('works controlled: the selection is the prop', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()
    const { rerender } = renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" selectedValues={['readme']} onSelectedValuesChange={onSelectedValuesChange} />)

    expect(item('README.md')).toHaveAttribute('aria-selected', 'true')

    await user.click(item('docs'))

    expect(onSelectedValuesChange).toHaveBeenCalledWith(['docs'])
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true')
    expect(item('docs')).toHaveAttribute('aria-selected', 'false')

    rerender(<Tree items={files} ariaLabel="Files" selectionMode="single" selectedValues={['docs']} onSelectedValuesChange={onSelectedValuesChange} />)

    expect(item('docs')).toHaveAttribute('aria-selected', 'true')
  })

  it('starts the tab stop on the first selected visible item', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['readme']} />)

    expect(item('README.md')).toHaveAttribute('tabindex', '0')
    expect(item('src')).toHaveAttribute('tabindex', '-1')
  })

  it('starts the tab stop on the first item when the selected one is hidden', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['button']} />)

    expect(item('src')).toHaveAttribute('tabindex', '0')
  })

  it('never says aria-checked nor aria-multiselectable', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['docs']} />)

    expect(screen.getByRole('tree')).not.toHaveAttribute('aria-multiselectable')
    expect(screen.getAllByRole('treeitem').some((node) => node.hasAttribute('aria-checked'))).toBe(false)
  })
})

describe('Tree multiple selection', () => {
  it('declares the tree as multiselectable, and gives each item aria-checked and no aria-selected', () => {
    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="multiple" defaultSelectedValues={['readme']} />)

    expect(screen.getByRole('tree')).toHaveAttribute('aria-multiselectable', 'true')
    expect(item('README.md')).toHaveAttribute('aria-checked', 'true')
    expect(item('src')).toHaveAttribute('aria-checked', 'false')
    expect(screen.getAllByRole('treeitem').some((node) => node.hasAttribute('aria-selected'))).toBe(false)
  })

  it('draws a box on every item, decorative', () => {
    const { container } = renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="multiple" defaultExpandedValues={['src']} />)

    expect(slotsOf(container, 'tree-checkbox')).toHaveLength(screen.getAllByRole('treeitem').length)
    expect(container.querySelector('input')).toBeNull()
  })

  it('toggles the mark with a click on the row, with Enter and with Space', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="multiple" onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(item('docs'))

    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['docs'])
    expect(item('docs')).toHaveAttribute('aria-checked', 'true')

    await user.keyboard('{Enter}')

    expect(item('docs')).toHaveAttribute('aria-checked', 'false')

    await user.keyboard('{End} ')

    expect(item('README.md')).toHaveAttribute('aria-checked', 'true')
    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['readme'])
  })

  it('does not open an item when its mark is toggled', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="multiple" />)

    await user.click(item('src'))

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
  })

  it('does not follow the focus: moving with the arrows marks nothing', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" selectionMode="multiple" />)

    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}')

    expect(screen.queryAllByRole('treeitem', { checked: true })).toHaveLength(0)
  })

  it('keeps parents and children independent without cascade', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" defaultExpandedValues={['projects']} />)

    await user.click(item('Projects'))

    expect(item('Projects')).toHaveAttribute('aria-checked', 'true')
    expect(item('Read')).toHaveAttribute('aria-checked', 'false')

    await user.click(item('Read'))

    expect(item('Projects')).toHaveAttribute('aria-checked', 'true')
  })

  it('does not toggle a disabled item, and does not report', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderWithProviders(<Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" defaultExpandedValues={['billing']} onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(item('Plans'))
    await user.keyboard('{Enter} ')

    expect(onSelectedValuesChange).not.toHaveBeenCalled()
    expect(item('Plans')).toHaveAttribute('aria-checked', 'false')
  })

  it('works controlled and uncontrolled', async () => {
    const user = userEvent.setup()

    const Controlled = () => {
      const [values, setValues] = useState<string[]>(['audit'])

      return (
        <>
          <Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" selectedValues={values} onSelectedValuesChange={setValues} />
          <output>{values.join(',')}</output>
        </>
      )
    }

    renderWithProviders(<Controlled />)

    await user.click(item('Billing'))

    expect(screen.getByRole('status')).toHaveTextContent('audit,billing')

    await user.click(item('Audit'))

    expect(screen.getByRole('status')).toHaveTextContent('billing')
  })

  it('starts from the default values and reports every change as a new list', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderWithProviders(<Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" defaultSelectedValues={['audit']} onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(item('Billing'))

    expect(onSelectedValuesChange).toHaveBeenCalledWith(['audit', 'billing'])
  })
})

describe('Tree cascade', () => {
  const open = ['projects', 'admin', 'billing']

  const renderPermissions = (props: Partial<Parameters<typeof Tree>[0]> = {}) => renderWithProviders(<Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" cascade defaultExpandedValues={open} {...props} />)

  it('marks a parent and every enabled descendant when the parent is marked', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderPermissions({ onSelectedValuesChange })

    await user.click(item('Projects'))

    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['projects', 'read', 'write', 'admin', 'invite', 'remove'])

    for (const name of ['Projects', 'Read', 'Write', 'Admin', 'Invite', 'Remove']) expect(item(name)).toHaveAttribute('aria-checked', 'true')

    expect(item('Billing')).toHaveAttribute('aria-checked', 'false')
  })

  it('unmarks the parent and all its descendants when it is marked and clicked again', async () => {
    const user = userEvent.setup()

    renderPermissions()

    await user.click(item('Projects'))
    await user.click(item('Projects'))

    for (const name of ['Projects', 'Read', 'Write', 'Admin', 'Invite', 'Remove']) expect(item(name)).toHaveAttribute('aria-checked', 'false')
  })

  it('shows a parent as mixed when only some of its descendants are marked', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderPermissions({ onSelectedValuesChange })

    await user.click(item('Read'))

    expect(item('Projects')).toHaveAttribute('aria-checked', 'mixed')
    expect(item('Projects')).toHaveAttribute('data-checked', 'mixed')
    expect(item('Admin')).toHaveAttribute('aria-checked', 'false')
    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['read'])
  })

  it('marks everything below a mixed parent when it is clicked', async () => {
    const user = userEvent.setup()

    renderPermissions()

    await user.click(item('Read'))
    await user.click(item('Projects'))

    for (const name of ['Projects', 'Read', 'Write', 'Admin', 'Invite', 'Remove']) expect(item(name)).toHaveAttribute('aria-checked', 'true')
  })

  it('puts a parent in the values when all its descendants are marked, and takes it out when one is not', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderPermissions({ onSelectedValuesChange })

    for (const name of ['Read', 'Write', 'Invite', 'Remove']) await user.click(item(name))

    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['read', 'write', 'invite', 'remove', 'admin', 'projects'])
    expect(item('Projects')).toHaveAttribute('aria-checked', 'true')

    await user.click(item('Invite'))

    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['read', 'write', 'remove'])
    expect(item('Admin')).toHaveAttribute('aria-checked', 'mixed')
  })

  it('never changes a disabled item by cascade, and the parent counts only the enabled ones', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderPermissions({ onSelectedValuesChange })

    await user.click(item('Billing'))

    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['billing', 'invoices'])
    expect(item('Plans')).toHaveAttribute('aria-checked', 'false')
    expect(item('Billing')).toHaveAttribute('aria-checked', 'true')
  })

  it('keeps a disabled item that was marked, marked, through the cascade of its parent', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderPermissions({ defaultSelectedValues: ['plans'], onSelectedValuesChange })

    await user.click(item('Billing'))
    await user.click(item('Billing'))

    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['plans'])
    expect(item('Plans')).toHaveAttribute('aria-checked', 'true')
  })

  it('reads the marks of the controlled values, with the parents derived', () => {
    renderPermissions({ selectedValues: ['read', 'write', 'invite', 'remove'] })

    expect(item('Admin')).toHaveAttribute('aria-checked', 'true')
    expect(item('Projects')).toHaveAttribute('aria-checked', 'true')
    expect(item('Billing')).toHaveAttribute('aria-checked', 'false')
  })

  it('is ignored outside the multiple mode', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={permissions} ariaLabel="Permissions" selectionMode="single" cascade defaultExpandedValues={['projects']} />)

    await user.click(item('Projects'))

    expect(item('Projects')).toHaveAttribute('aria-selected', 'true')
    expect(item('Read')).toHaveAttribute('aria-selected', 'false')
  })

  it('has no accessibility violations with mixed and disabled items', async () => {
    const { container } = renderPermissions({ defaultSelectedValues: ['read', 'plans'] })

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Tree row click', () => {
  it('calls onAction and toggles an item that opens, in none mode', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" onAction={onAction} />)

    await user.click(item('src'))

    expect(onAction).toHaveBeenCalledWith('src')
    expect(item('src')).toHaveAttribute('aria-expanded', 'true')

    await user.click(item('src'))

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')

    await user.click(item('README.md'))

    expect(onAction).toHaveBeenLastCalledWith('readme')
  })

  it('toggles a disabled item that opens, but does not call onAction for it', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={[{ value: 'locked', label: 'Locked', disabled: true, children: [{ value: 'inside', label: 'Inside' }] }]} ariaLabel="Files" onAction={onAction} />)

    await user.click(item('Locked'))

    expect(item('Locked')).toHaveAttribute('aria-expanded', 'true')
    expect(onAction).not.toHaveBeenCalled()
  })

  it('gives the click on a nested row to that row alone', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={files} ariaLabel="Files" onAction={onAction} defaultExpandedValues={['src']} />)

    await user.click(item('index.ts'))

    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onAction).toHaveBeenCalledWith('index')
  })
})

describe('Tree roving focus', () => {
  it('moves the focus to the ancestor when the focused item is hidden by closing the ancestor from its chevron', () => {
    const { container } = renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />)

    act(() => item('Button.tsx').focus())

    expect(item('Button.tsx')).toHaveFocus()

    fireEvent.click(slotsOf(container, 'tree-toggle')[0])

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(item('src')).toHaveFocus()
    expect(item('src')).toHaveAttribute('tabindex', '0')
    expect(screen.queryByRole('treeitem', { name: 'Button.tsx' })).not.toBeInTheDocument()
  })

  it('goes up one level at a time with the left arrow, closing each open item on the way', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />)

    await user.click(item('Button.tsx'))
    await user.keyboard('{ArrowLeft}')

    expect(item('components')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')

    expect(item('components')).toHaveAttribute('aria-expanded', 'false')

    await user.keyboard('{ArrowLeft}')

    expect(item('src')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(item('src')).toHaveFocus()
    expect(item('src')).toHaveAttribute('tabindex', '0')
  })

  it('moves the tab stop to the ancestor when the open values change from outside', async () => {
    const user = userEvent.setup()

    const Outside = () => {
      const [open, setOpen] = useState(['src', 'components'])

      return (
        <>
          <button type="button" onClick={() => setOpen(['src'])}>
            Collapse
          </button>
          <Tree items={files} ariaLabel="Files" expandedValues={open} />
        </>
      )
    }

    renderWithProviders(<Outside />)

    act(() => item('Button.tsx').focus())

    expect(item('Button.tsx')).toHaveAttribute('tabindex', '0')

    await user.click(screen.getByRole('button', { name: 'Collapse' }))

    expect(item('components')).toHaveAttribute('tabindex', '0')
    expect(screen.getAllByRole('treeitem').filter((node) => node.tabIndex === 0)).toHaveLength(1)
  })

  it('moves the tab stop to an item that exists when the focused one leaves the items', async () => {
    const user = userEvent.setup()

    const Outside = () => {
      const [list, setList] = useState(files)

      return (
        <>
          <button type="button" onClick={() => setList(files.filter((entry) => entry.value !== 'docs'))}>
            Remove
          </button>
          <Tree items={list} ariaLabel="Files" />
        </>
      )
    }

    renderWithProviders(<Outside />)

    act(() => item('docs').focus())

    expect(item('docs')).toHaveAttribute('tabindex', '0')

    await user.click(screen.getByRole('button', { name: 'Remove' }))

    expect(item('src')).toHaveAttribute('tabindex', '0')
    expect(screen.getAllByRole('treeitem').filter((node) => node.tabIndex === 0)).toHaveLength(1)
  })

  it('gets a tab stop when the items arrive after the first render', async () => {
    const user = userEvent.setup()

    const Late = () => {
      const [list, setList] = useState<TreeItem[]>([])

      return (
        <>
          <button type="button" onClick={() => setList(files)}>
            Load
          </button>
          <Tree items={list} ariaLabel="Files" />
        </>
      )
    }

    renderWithProviders(<Late />)

    await user.click(screen.getByRole('button', { name: 'Load' }))

    expect(item('src')).toHaveAttribute('tabindex', '0')
  })

  it('follows a click and a programmatic focus', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={files} ariaLabel="Files" />)

    await user.click(item('README.md'))

    expect(item('README.md')).toHaveAttribute('tabindex', '0')
    expect(item('src')).toHaveAttribute('tabindex', '-1')

    act(() => item('docs').focus())

    expect(item('docs')).toHaveAttribute('tabindex', '0')
    expect(item('README.md')).toHaveAttribute('tabindex', '-1')
  })
})

describe('Tree rendering', () => {
  const setup = (size: number) => {
    const renders = new Map<string, number>()

    const counted = (value: string, children?: TreeItem[]): TreeItem => ({
      value,
      textValue: value,
      children,
      get label() {
        renders.set(value, (renders.get(value) ?? 0) + 1)

        return value
      }
    })

    const items = Array.from({ length: size }, (_, index) => counted(`item${index}`, index === 1 ? [counted('child0'), counted('child1')] : undefined))

    const changed = (before: Map<string, number>) => [...renders].filter(([value, count]) => count !== (before.get(value) ?? 0)).map(([value]) => value)

    return { items, renders, changed }
  }

  it('renders only the item that loses the tab stop and the one that gets it when the focus moves', async () => {
    const user = userEvent.setup()
    const { items, renders, changed } = setup(40)

    renderWithProviders(<Tree items={items} ariaLabel="Files" />)

    await user.tab()

    let before = new Map(renders)

    await user.keyboard('{ArrowDown}')

    expect(changed(before).sort()).toEqual(['item0', 'item1'])

    before = new Map(renders)

    await user.keyboard('{ArrowDown}{ArrowDown}')

    expect(changed(before).sort()).toEqual(['item1', 'item2', 'item3'])
    expect([...renders.values()].reduce((sum, count) => sum + count, 0)).toBeLessThan(40 + 8)
  })

  it('renders only the item that opens, the children that appear and the one that loses the tab stop, when an item opens', async () => {
    const user = userEvent.setup()
    const { items, renders, changed } = setup(40)

    renderWithProviders(<Tree items={items} ariaLabel="Files" />)

    const before = new Map(renders)

    await user.click(item('item1'))

    expect(changed(before).sort()).toEqual(['child0', 'child1', 'item0', 'item1'])
  })

  it('renders only the item whose mark changes, and the one that gets the focus, when a mark is toggled', async () => {
    const user = userEvent.setup()
    const { items, renders, changed } = setup(40)

    renderWithProviders(<Tree items={items} ariaLabel="Files" selectionMode="multiple" />)

    const before = new Map(renders)

    await user.click(item('item5'))

    expect(changed(before).sort()).toEqual(['item0', 'item5'])
  })
})

describe('Tree disabled subtree', () => {
  const branch: TreeItem[] = [
    { value: 'free', label: 'Free' },
    {
      value: 'locked',
      label: 'Locked',
      disabled: true,
      children: [{ value: 'inner', label: 'Inner', children: [{ value: 'deep', label: 'Deep' }] }, { value: 'leaf', label: 'Leaf' }]
    }
  ]

  const open = ['locked', 'inner']

  it('marks every item of a disabled branch as disabled, however deep, and leaves the others alone', () => {
    renderWithProviders(<Tree items={branch} ariaLabel="Files" defaultExpandedValues={open} />)

    for (const name of ['Locked', 'Inner', 'Deep', 'Leaf']) {
      expect(item(name)).toHaveAttribute('aria-disabled', 'true')
      expect(item(name)).toHaveAttribute('data-disabled', '')
    }

    expect(item('Free')).not.toHaveAttribute('aria-disabled')
  })

  it('opens, closes and focuses the items of the branch with the keyboard, so the content can be read', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Tree items={branch} ariaLabel="Files" />)

    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}')

    expect(item('Inner')).toHaveAttribute('aria-expanded', 'true')
    expect(item('Deep')).toHaveFocus()

    await user.keyboard('{ArrowLeft}{ArrowLeft}')

    expect(item('Inner')).toHaveAttribute('aria-expanded', 'false')
  })

  it('never runs onAction for anything in the branch, by click, Enter or Space', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()

    renderWithProviders(<Tree items={branch} ariaLabel="Files" defaultExpandedValues={open} onAction={onAction} />)

    await user.click(item('Leaf'))
    await user.click(item('Deep'))
    await user.keyboard('{Enter} ')

    expect(onAction).not.toHaveBeenCalled()

    await user.click(item('Free'))

    expect(onAction).toHaveBeenCalledWith('free')
  })

  it('selects nothing in the branch in single mode', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()

    renderWithProviders(<Tree items={branch} ariaLabel="Files" selectionMode="single" defaultExpandedValues={open} onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(item('Leaf'))
    await user.click(item('Deep'))
    await user.keyboard('{Enter} ')

    expect(onSelectedValuesChange).not.toHaveBeenCalled()
  })

  it('marks nothing in the branch in multiple mode, and the cascade of a parent skips it', async () => {
    const user = userEvent.setup()
    const onSelectedValuesChange = vi.fn()
    const items: TreeItem[] = [{ value: 'top', label: 'Top', children: [{ value: 'free', label: 'Free' }, ...branch.slice(1)] }]

    renderWithProviders(<Tree items={items} ariaLabel="Files" selectionMode="multiple" cascade defaultExpandedValues={['top', ...open]} onSelectedValuesChange={onSelectedValuesChange} />)

    await user.click(item('Leaf'))
    await user.click(item('Locked'))

    expect(onSelectedValuesChange).not.toHaveBeenCalled()

    await user.click(item('Top'))

    expect(onSelectedValuesChange).toHaveBeenLastCalledWith(['top', 'free'])
    expect(item('Leaf')).toHaveAttribute('aria-checked', 'false')
    expect(item('Top')).toHaveAttribute('aria-checked', 'true')
  })

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<Tree items={branch} ariaLabel="Files" selectionMode="multiple" defaultExpandedValues={open} />)

    expect(await axe(container)).toHaveNoViolations()
  })
})
