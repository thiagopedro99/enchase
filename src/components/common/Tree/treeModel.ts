import type { TreeItem, TreeMark, TreeModel, TreeNodeInfo, TreeSelectionMode } from './types.ts'

const visit = (nodes: Map<string, TreeNodeInfo>, list: readonly TreeItem[], parent: string | undefined, level: number, inherited: boolean) => {
  const values: string[] = []

  for (const item of list) {
    values.push(item.value)

    if (nodes.has(item.value)) continue

    const childValues: string[] = []

    const disabled = inherited || item.disabled === true

    nodes.set(item.value, { item, parent, level, opens: item.children !== undefined, disabled, childValues })
    childValues.push(...visit(nodes, item.children ?? [], item.value, level + 1, disabled))
  }

  return values
}

export const buildTreeModel = (items: readonly TreeItem[]): TreeModel => {
  const nodes = new Map<string, TreeNodeInfo>()
  const roots = visit(nodes, items, undefined, 1, false)

  return { nodes, roots }
}

export const siblingsOf = (model: TreeModel, value: string) => {
  const parent = model.nodes.get(value)?.parent

  return parent === undefined ? model.roots : (model.nodes.get(parent)?.childValues ?? [])
}

export const visibleValues = (model: TreeModel, expanded: ReadonlySet<string>) => {
  const values: string[] = []

  const walk = (list: readonly string[]) => {
    for (const value of list) {
      const node = model.nodes.get(value)

      values.push(value)

      if (node && node.childValues.length > 0 && expanded.has(value)) walk(node.childValues)
    }
  }

  walk(model.roots)

  return values
}

export const textOf = (node: TreeNodeInfo | undefined) => node?.item.textValue ?? (typeof node?.item.label === 'string' ? node.item.label : '')

export const initialActive = (visible: readonly string[], marks: ReadonlyMap<string, TreeMark>, mode: TreeSelectionMode) => {
  const selected = mode === 'none' ? undefined : visible.find((value) => marks.get(value) === 'true')

  return selected ?? visible[0]
}

export const resolveActive = (current: string | undefined, model: TreeModel, visibleIndex: ReadonlyMap<string, number>, fallback: () => string | undefined) => {
  let value = current

  while (value !== undefined) {
    if (visibleIndex.has(value)) return value

    value = model.nodes.get(value)?.parent
  }

  return fallback()
}
