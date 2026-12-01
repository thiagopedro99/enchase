import type { TreeMark, TreeModel, TreeSelectionMode } from './types.ts'

interface TreeCount {
  total: number
  checked: number
}

const nothing: TreeCount = { total: 0, checked: 0 }

const derive = (own: boolean, disabled: boolean, count: TreeCount): TreeMark => {
  if (disabled || count.total === 0) return own ? 'true' : 'false'
  if (count.checked === count.total) return 'true'

  return count.checked === 0 ? 'false' : 'mixed'
}

const countBelow = (model: TreeModel, selected: ReadonlySet<string>, value: string): TreeCount => {
  let total = 0
  let checked = 0

  for (const child of model.nodes.get(value)?.childValues ?? []) {
    const info = model.nodes.get(child)

    if (!info) continue

    if (info.childValues.length > 0) {
      const below = countBelow(model, selected, child)

      total += below.total
      checked += below.checked
    } else if (!info.item.disabled) {
      total += 1
      checked += selected.has(child) ? 1 : 0
    }
  }

  return { total, checked }
}

const enabledBelow = (model: TreeModel, value: string): string[] =>
  (model.nodes.get(value)?.childValues ?? []).flatMap((child) => {
    const info = model.nodes.get(child)

    if (!info) return []

    return [...(info.item.disabled ? [] : [child]), ...enabledBelow(model, child)]
  })

export const computeMarks = (model: TreeModel, mode: TreeSelectionMode, selectedValues: readonly string[], cascade: boolean) => {
  const marks = new Map<string, TreeMark>()
  const selected = new Set(selectedValues)

  if (mode === 'none') return marks

  if (mode === 'single') {
    if (selectedValues[0] !== undefined) marks.set(selectedValues[0], 'true')

    return marks
  }

  if (!cascade) {
    for (const value of selected) marks.set(value, 'true')

    return marks
  }

  const walk = (value: string): TreeCount => {
    const node = model.nodes.get(value)

    if (!node) return nothing

    if (node.childValues.length === 0) {
      const own = selected.has(value)

      if (own) marks.set(value, 'true')

      return node.item.disabled ? nothing : { total: 1, checked: own ? 1 : 0 }
    }

    let total = 0
    let checked = 0

    for (const child of node.childValues) {
      const below = walk(child)

      total += below.total
      checked += below.checked
    }

    const mark = derive(selected.has(value), node.item.disabled === true, { total, checked })

    if (mark !== 'false') marks.set(value, mark)

    return { total, checked }
  }

  model.roots.forEach(walk)

  return marks
}

export const toggleMark = (model: TreeModel, selectedValues: readonly string[], value: string, cascade: boolean) => {
  const node = model.nodes.get(value)

  if (!node || node.item.disabled) return undefined

  const selected = new Set(selectedValues)
  const set = (target: string, on: boolean) => (on ? selected.add(target) : selected.delete(target))

  if (!cascade || node.childValues.length === 0) {
    set(value, !selected.has(value))
  } else {
    const on = derive(selected.has(value), false, countBelow(model, selected, value)) !== 'true'

    set(value, on)
    for (const below of enabledBelow(model, value)) set(below, on)
  }

  if (cascade) {
    for (let parent = node.parent; parent !== undefined; parent = model.nodes.get(parent)?.parent) {
      const info = model.nodes.get(parent)
      const count = countBelow(model, selected, parent)

      if (info && !info.item.disabled && count.total > 0) set(parent, count.checked === count.total)
    }
  }

  return [...selected]
}

export const selectSingle = (model: TreeModel, selectedValues: readonly string[], value: string) => {
  const node = model.nodes.get(value)

  if (!node || node.item.disabled) return undefined
  if (selectedValues.length === 1 && selectedValues[0] === value) return undefined

  return [value]
}
