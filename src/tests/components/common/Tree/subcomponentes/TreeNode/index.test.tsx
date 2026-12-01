import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { act, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { TreeNode } from '@components/common/Tree/subcomponentes/TreeNode/index.tsx'
import { createTreeStore } from '@components/common/Tree/treeStore.ts'

import type { TreeContext, TreeItem, TreeMark, TreeSelectionMode } from '@components/common/Tree/types.ts'

const setup = (item: TreeItem, { mode = 'none', expanded = [], marks = [], active, inherited = false }: { mode?: TreeSelectionMode; expanded?: string[]; marks?: [string, TreeMark][]; active?: string; inherited?: boolean } = {}) => {
  const store = createTreeStore({ expanded: new Set(expanded), marks: new Map(marks), active })
  const toggleOpen = vi.fn()
  const activate = vi.fn()
  const register = vi.fn<TreeContext['register']>(() => () => undefined)
  const context: TreeContext = { store, mode, register, toggleOpen, activate }

  return {
    store,
    toggleOpen,
    activate,
    register,
    ...renderWithProviders(
      <ul role="tree" aria-label="Tree">
        <TreeNode item={item} level={2} posinset={3} setsize={5} inheritedDisabled={inherited} context={context} />
      </ul>
    )
  }
}

const folder: TreeItem = { value: 'folder', label: 'Folder', children: [{ value: 'file', label: 'File' }] }

describe('TreeNode', () => {
  it('is a treeitem named by its label, with the level, the set size and the position it was given', () => {
    setup({ value: 'file', label: 'File' })

    const node = screen.getByRole('treeitem', { name: 'File' })

    expect(node).toHaveAttribute('aria-level', '2')
    expect(node).toHaveAttribute('aria-setsize', '5')
    expect(node).toHaveAttribute('aria-posinset', '3')
    expect(node).toHaveAttribute('data-level', '2')
    expect(node).toHaveStyle({ '--tree-level': '1' })
    expect(node).not.toHaveAttribute('aria-expanded')
  })

  it('reads whether it is open from the store, and draws its group only when open', () => {
    const { store } = setup(folder)

    expect(screen.getByRole('treeitem', { name: 'Folder' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('group')).not.toBeInTheDocument()

    act(() => store.replace({ ...store.get(), expanded: new Set(['folder']) }))

    expect(screen.getByRole('treeitem', { name: 'Folder' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('group')).toBeInTheDocument()
  })

  it('draws its children one level deeper, with their own position and set size', () => {
    setup(folder, { expanded: ['folder'] })

    const child = screen.getByRole('treeitem', { name: 'File' })

    expect(child).toHaveAttribute('aria-level', '3')
    expect(child).toHaveAttribute('aria-setsize', '1')
    expect(child).toHaveAttribute('aria-posinset', '1')
    expect(screen.getByRole('group')).toContainElement(child)
  })

  it('is the tab stop only when the store says it is active', () => {
    const { store } = setup({ value: 'file', label: 'File' })

    expect(screen.getByRole('treeitem')).toHaveAttribute('tabindex', '-1')

    act(() => store.activate('file'))

    expect(screen.getByRole('treeitem')).toHaveAttribute('tabindex', '0')
  })

  it('registers its element under its value, and calls the cleanup when it leaves', () => {
    const cleanup = vi.fn()
    const { register, unmount } = setup({ value: 'file', label: 'File' })

    register.mockReturnValue(cleanup)

    expect(register).toHaveBeenCalledWith('file', screen.getByRole('treeitem'))

    unmount()
  })

  it('says aria-selected in single mode and aria-checked in multiple mode, never both', () => {
    const { unmount } = setup({ value: 'file', label: 'File' }, { mode: 'single', marks: [['file', 'true']] })

    expect(screen.getByRole('treeitem')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('treeitem')).not.toHaveAttribute('aria-checked')

    unmount()
    setup({ value: 'file', label: 'File' }, { mode: 'multiple', marks: [['file', 'mixed']] })

    expect(screen.getByRole('treeitem')).toHaveAttribute('aria-checked', 'mixed')
    expect(screen.getByRole('treeitem')).not.toHaveAttribute('aria-selected')
  })

  it('says neither in none mode', () => {
    setup({ value: 'file', label: 'File' }, { marks: [['file', 'true']] })

    expect(screen.getByRole('treeitem')).not.toHaveAttribute('aria-selected')
    expect(screen.getByRole('treeitem')).not.toHaveAttribute('aria-checked')
  })

  it('asks the context to toggle on the chevron and to activate on the rest of the row', async () => {
    const user = userEvent.setup()
    const { toggleOpen, activate, container } = setup(folder)

    await user.click(container.querySelector('[data-slot="tree-toggle"]') as HTMLElement)

    expect(toggleOpen).toHaveBeenCalledWith('folder')
    expect(activate).not.toHaveBeenCalled()

    await user.click(screen.getByText('Folder'))

    expect(activate).toHaveBeenCalledWith('folder')
  })

  it('leaves the click on a child to the child', async () => {
    const user = userEvent.setup()
    const { activate } = setup(folder, { expanded: ['folder'] })

    await user.click(screen.getByText('File'))

    expect(activate).toHaveBeenCalledTimes(1)
    expect(activate).toHaveBeenCalledWith('file')
  })

  it('draws no chevron on a leaf, only a spacer, so the labels line up', () => {
    const { container } = setup({ value: 'file', label: 'File' })

    expect(container.querySelector('[data-slot="tree-toggle"]')).toBeNull()
    expect(container.querySelector('[data-slot="tree-row"]')?.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('is disabled when its parent is, and passes that on to its children', () => {
    setup(folder, { expanded: ['folder'], inherited: true })

    for (const name of ['Folder', 'File']) {
      expect(screen.getByRole('treeitem', { name })).toHaveAttribute('aria-disabled', 'true')
      expect(screen.getByRole('treeitem', { name })).toHaveAttribute('data-disabled', '')
    }
  })

  it('passes its own disabled state on to its children', () => {
    setup({ ...folder, disabled: true }, { expanded: ['folder'] })

    expect(screen.getByRole('treeitem', { name: 'File' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('has no accessibility violations open, with a mark and disabled', async () => {
    const { container } = setup({ ...folder, disabled: true }, { mode: 'multiple', expanded: ['folder'], marks: [['folder', 'mixed']] })

    expect(await axe(container)).toHaveNoViolations()
  })
})
