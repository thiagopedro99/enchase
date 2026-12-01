import type { TreeSnapshot, TreeStore } from './types.ts'

export const openBit = 1

export const activeBit = 2

export const checkedBit = 4

export const mixedBit = 8

export const itemStateOf = (snapshot: TreeSnapshot, value: string) => {
  const mark = snapshot.marks.get(value)

  return (snapshot.expanded.has(value) ? openBit : 0) | (snapshot.active === value ? activeBit : 0) | (mark === 'true' ? checkedBit : 0) | (mark === 'mixed' ? mixedBit : 0)
}

export const createTreeStore = (initial: TreeSnapshot): TreeStore => {
  let snapshot = initial
  const listeners = new Set<() => void>()

  const replace = (next: TreeSnapshot) => {
    if (next.expanded === snapshot.expanded && next.marks === snapshot.marks && next.active === snapshot.active) return

    snapshot = next
    listeners.forEach((listener) => listener())
  }

  return {
    get: () => snapshot,
    replace,
    activate: (value) => replace({ ...snapshot, active: value }),
    subscribe: (listener) => {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    }
  }
}
