import { describe, expect, it, vi } from 'vitest'

import { activeBit, checkedBit, createTreeStore, itemStateOf, mixedBit, openBit } from '@components/common/Tree/treeStore.ts'

import type { TreeSnapshot } from '@components/common/Tree/types.ts'

const snapshot = (): TreeSnapshot => ({ expanded: new Set(['a']), marks: new Map([['a', 'mixed'], ['b', 'true']]), active: 'b' })

describe('itemStateOf', () => {
  it('packs open, active, checked and mixed into one number', () => {
    const state = snapshot()

    expect(itemStateOf(state, 'a')).toBe(openBit | mixedBit)
    expect(itemStateOf(state, 'b')).toBe(activeBit | checkedBit)
    expect(itemStateOf(state, 'c')).toBe(0)
  })
})

describe('createTreeStore', () => {
  it('gives the snapshot it was created with', () => {
    const initial = snapshot()

    expect(createTreeStore(initial).get()).toBe(initial)
  })

  it('tells the listeners when the snapshot changes, and not when it stays the same', () => {
    const initial = snapshot()
    const store = createTreeStore(initial)
    const listener = vi.fn()

    store.subscribe(listener)
    store.replace({ ...initial })
    expect(listener).not.toHaveBeenCalled()

    store.replace({ ...initial, active: 'a' })
    expect(listener).toHaveBeenCalledTimes(1)
    expect(store.get().active).toBe('a')
  })

  it('activates an item and tells nobody twice about the same one', () => {
    const store = createTreeStore(snapshot())
    const listener = vi.fn()

    store.subscribe(listener)
    store.activate('c')
    store.activate('c')

    expect(listener).toHaveBeenCalledTimes(1)
    expect(store.get().active).toBe('c')
  })

  it('stops telling a listener that unsubscribed', () => {
    const store = createTreeStore(snapshot())
    const listener = vi.fn()

    store.subscribe(listener)()
    store.activate('c')

    expect(listener).not.toHaveBeenCalled()
  })
})
