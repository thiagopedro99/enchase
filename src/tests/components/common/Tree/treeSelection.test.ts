import { describe, expect, it } from 'vitest'

import { buildTreeModel } from '@components/common/Tree/treeModel.ts'
import { computeMarks, selectSingle, toggleMark } from '@components/common/Tree/treeSelection.ts'

import type { TreeItem } from '@components/common/Tree/types.ts'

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

const model = buildTreeModel(permissions)

const entries = (marks: ReturnType<typeof computeMarks>) => Object.fromEntries(marks)

describe('computeMarks', () => {
  it('has no marks without selection', () => {
    expect(computeMarks(model, 'none', ['read'], true).size).toBe(0)
  })

  it('marks only the first value in single mode', () => {
    expect(entries(computeMarks(model, 'single', ['write', 'read'], false))).toEqual({ write: 'true' })
    expect(computeMarks(model, 'single', [], false).size).toBe(0)
  })

  it('marks exactly what is selected in multiple mode without cascade, parents included', () => {
    expect(entries(computeMarks(model, 'multiple', ['projects', 'invite'], false))).toEqual({ projects: 'true', invite: 'true' })
  })

  it('derives a parent from its descendants with cascade: mixed for some, true for all', () => {
    expect(entries(computeMarks(model, 'multiple', ['read'], true))).toEqual({ read: 'true', projects: 'mixed' })
    expect(entries(computeMarks(model, 'multiple', ['read', 'write', 'invite', 'remove'], true))).toEqual({ read: 'true', write: 'true', invite: 'true', remove: 'true', admin: 'true', projects: 'true' })
    expect(entries(computeMarks(model, 'multiple', ['invite', 'remove'], true))).toEqual({ invite: 'true', remove: 'true', admin: 'true', projects: 'mixed' })
  })

  it('ignores what a parent says about itself when its descendants say otherwise', () => {
    expect(entries(computeMarks(model, 'multiple', ['projects'], true))).toEqual({})
  })

  it('counts only the enabled descendants, so a parent is true when every enabled one is', () => {
    expect(entries(computeMarks(model, 'multiple', ['invoices'], true))).toEqual({ invoices: 'true', billing: 'true' })
  })

  it('keeps the mark of a disabled item as it is stored, and never derives it', () => {
    expect(entries(computeMarks(model, 'multiple', ['plans'], true))).toEqual({ plans: 'true' })
  })

  it('uses what a parent says about itself when it has no enabled descendant', () => {
    const only = buildTreeModel([{ value: 'a', label: 'a', children: [{ value: 'b', label: 'b', disabled: true }] }, { value: 'c', label: 'c', children: [] }])

    expect(entries(computeMarks(only, 'multiple', ['a', 'c'], true))).toEqual({ a: 'true', c: 'true' })
    expect(entries(computeMarks(only, 'multiple', [], true))).toEqual({})
  })

  it('counts nothing below a disabled item, so its children keep their own marks and do not count for the ancestors', () => {
    const nested = buildTreeModel([{ value: 'top', label: 'top', children: [{ value: 'locked', label: 'locked', disabled: true, children: [{ value: 'inside', label: 'inside' }] }] }])

    expect(entries(computeMarks(nested, 'multiple', ['inside'], true))).toEqual({ inside: 'true' })
    expect(entries(computeMarks(nested, 'multiple', ['top'], true))).toEqual({ top: 'true' })
  })
})

describe('toggleMark', () => {
  it('flips a leaf and adds or removes only it', () => {
    expect(toggleMark(model, [], 'read', false)).toEqual(['read'])
    expect(toggleMark(model, ['read', 'write'], 'read', false)).toEqual(['write'])
  })

  it('flips a parent alone without cascade', () => {
    expect(toggleMark(model, [], 'projects', false)).toEqual(['projects'])
    expect(toggleMark(model, ['projects', 'read'], 'projects', false)).toEqual(['read'])
  })

  it('does nothing for a disabled item or one that does not exist', () => {
    expect(toggleMark(model, [], 'plans', true)).toBeUndefined()
    expect(toggleMark(model, [], 'ghost', true)).toBeUndefined()
  })

  it('checks a parent and every enabled descendant with cascade, nested parents included', () => {
    expect(toggleMark(model, [], 'projects', true)).toEqual(['projects', 'read', 'write', 'admin', 'invite', 'remove'])
  })

  it('checks a mixed parent, and unchecks a checked one with all its descendants', () => {
    expect(toggleMark(model, ['read'], 'projects', true)).toEqual(['read', 'projects', 'write', 'admin', 'invite', 'remove'])
    expect(toggleMark(model, ['projects', 'read', 'write', 'admin', 'invite', 'remove'], 'projects', true)).toEqual([])
  })

  it('never changes a disabled descendant by cascade, in either direction', () => {
    expect(toggleMark(model, [], 'billing', true)).toEqual(['billing', 'invoices'])
    expect(toggleMark(model, ['plans'], 'billing', true)).toEqual(['plans', 'billing', 'invoices'])
    expect(toggleMark(model, ['plans', 'billing', 'invoices'], 'billing', true)).toEqual(['plans'])
  })

  it('updates the ancestors after a leaf: checked when every enabled descendant is, out otherwise', () => {
    expect(toggleMark(model, ['read', 'write', 'invite'], 'remove', true)).toEqual(['read', 'write', 'invite', 'remove', 'admin', 'projects'])
    expect(toggleMark(model, ['projects', 'read', 'write', 'admin', 'invite', 'remove'], 'invite', true)).toEqual(['read', 'write', 'remove'])
  })

  it('does nothing for an item below a disabled one, enabled as it may be', () => {
    const nested = buildTreeModel([{ value: 'top', label: 'top', children: [{ value: 'locked', label: 'locked', disabled: true, children: [{ value: 'inside', label: 'inside' }] }] }])

    expect(toggleMark(nested, [], 'inside', true)).toBeUndefined()
    expect(toggleMark(nested, [], 'locked', true)).toBeUndefined()
  })

  it('never changes anything below a disabled item by the cascade of an ancestor, and the ancestor counts only what is enabled', () => {
    const nested = buildTreeModel([{ value: 'top', label: 'top', children: [{ value: 'free', label: 'free' }, { value: 'locked', label: 'locked', disabled: true, children: [{ value: 'inside', label: 'inside' }] }] }])

    expect(toggleMark(nested, [], 'top', true)).toEqual(['top', 'free'])
    expect(toggleMark(nested, ['inside'], 'top', true)).toEqual(['inside', 'top', 'free'])
    expect(toggleMark(nested, ['top', 'free', 'inside'], 'top', true)).toEqual(['inside'])
    expect(toggleMark(nested, [], 'free', true)).toEqual(['free', 'top'])
  })

  it('does not touch the ancestors without cascade', () => {
    expect(toggleMark(model, ['read', 'write', 'invite'], 'remove', false)).toEqual(['read', 'write', 'invite', 'remove'])
  })

  it('keeps values that are not in the tree', () => {
    expect(toggleMark(model, ['stale'], 'read', true)).toEqual(['stale', 'read'])
  })
})

describe('selectSingle', () => {
  it('replaces the selection with the value', () => {
    expect(selectSingle(model, [], 'read')).toEqual(['read'])
    expect(selectSingle(model, ['write'], 'read')).toEqual(['read'])
  })

  it('changes nothing for the value that is already the only one selected', () => {
    expect(selectSingle(model, ['read'], 'read')).toBeUndefined()
  })

  it('collapses a longer list to the value', () => {
    expect(selectSingle(model, ['read', 'write'], 'read')).toEqual(['read'])
  })

  it('does nothing for an item below a disabled one', () => {
    const nested = buildTreeModel([{ value: 'locked', label: 'locked', disabled: true, children: [{ value: 'inside', label: 'inside' }] }])

    expect(selectSingle(nested, [], 'inside')).toBeUndefined()
  })

  it('does nothing for a disabled item or one that does not exist', () => {
    expect(selectSingle(model, [], 'plans')).toBeUndefined()
    expect(selectSingle(model, [], 'ghost')).toBeUndefined()
  })
})
