import type { FocusEvent, HTMLAttributes, KeyboardEvent, ReactNode, Ref } from 'react'

export type TreeSelectionMode = 'none' | 'single' | 'multiple'

export type TreeSize = 'sm' | 'md'

export type TreeMark = 'true' | 'false' | 'mixed'

export interface TreeItem {
  value: string
  label: ReactNode
  textValue?: string | undefined
  icon?: ReactNode | undefined
  disabled?: boolean | undefined
  children?: TreeItem[] | undefined
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children' | 'defaultValue' | 'onChange'> {
  items: TreeItem[]
  expandedValues?: string[] | undefined
  defaultExpandedValues?: string[] | undefined
  onExpandedValuesChange?: ((values: string[]) => void) | undefined
  selectionMode?: TreeSelectionMode | undefined
  selectedValues?: string[] | undefined
  defaultSelectedValues?: string[] | undefined
  onSelectedValuesChange?: ((values: string[]) => void) | undefined
  cascade?: boolean | undefined
  onAction?: ((value: string) => void) | undefined
  size?: TreeSize | undefined
  ariaLabel?: string | undefined
  ref?: Ref<HTMLUListElement> | undefined
}

export interface TreeNodeInfo {
  item: TreeItem
  parent: string | undefined
  level: number
  opens: boolean
  disabled: boolean
  childValues: string[]
}

export interface TreeModel {
  nodes: Map<string, TreeNodeInfo>
  roots: string[]
}

export interface TreeSnapshot {
  expanded: ReadonlySet<string>
  marks: ReadonlyMap<string, TreeMark>
  active: string | undefined
}

export interface TreeStore {
  get: () => TreeSnapshot
  replace: (next: TreeSnapshot) => void
  activate: (value: string) => void
  subscribe: (listener: () => void) => () => void
}

export interface TreeContext {
  store: TreeStore
  mode: TreeSelectionMode
  register: (value: string, element: HTMLLIElement) => () => void
  toggleOpen: (value: string) => void
  activate: (value: string) => void
}

export interface UseTreeOptions {
  items: TreeItem[]
  expandedValues: string[] | undefined
  defaultExpandedValues: string[] | undefined
  onExpandedValuesChange: ((values: string[]) => void) | undefined
  selectionMode: TreeSelectionMode
  selectedValues: string[] | undefined
  defaultSelectedValues: string[] | undefined
  onSelectedValuesChange: ((values: string[]) => void) | undefined
  cascade: boolean
  onAction: ((value: string) => void) | undefined
}

export interface UseTreeReturn {
  context: TreeContext
  onKeyDown: (event: KeyboardEvent<HTMLUListElement>) => void
  onFocus: (event: FocusEvent<HTMLUListElement>) => void
}
