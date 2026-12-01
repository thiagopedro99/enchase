import type { TreeContext, TreeItem } from '../../types.ts'

export interface TreeNodeProps {
  item: TreeItem
  level: number
  posinset: number
  setsize: number
  inheritedDisabled: boolean
  context: TreeContext
}
