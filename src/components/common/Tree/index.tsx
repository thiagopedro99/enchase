import { defaultCascade, defaultSelectionMode, defaultSize } from './defaultData.ts'
import { TreeNode } from './subcomponentes/TreeNode/index.tsx'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import { useTree } from './useTree.ts'
import styles from './styles.module.css'

import type { TreeProps } from './types.ts'

export const Tree = ({
  items,
  expandedValues,
  defaultExpandedValues,
  onExpandedValuesChange,
  selectionMode = defaultSelectionMode,
  selectedValues,
  defaultSelectedValues,
  onSelectedValuesChange,
  cascade = defaultCascade,
  onAction,
  size = defaultSize,
  ariaLabel,
  ...props
}: TreeProps) => {
  const tree = useTree({ items, expandedValues, defaultExpandedValues, onExpandedValuesChange, selectionMode, selectedValues, defaultSelectedValues, onSelectedValuesChange, cascade, onAction })

  const own = {
    ...slot('tree'),
    className: styles.tree,
    role: 'tree',
    'aria-label': ariaLabel,
    'aria-multiselectable': selectionMode === 'multiple' ? true : undefined,
    'data-size': size,
    onKeyDown: tree.onKeyDown,
    onFocus: tree.onFocus
  }

  if (items.length === 0) return null

  return (
    <ul {...mergeProps(own, props)}>
      {items.map((item, index) => (
        <TreeNode key={item.value} item={item} level={1} posinset={index + 1} setsize={items.length} inheritedDisabled={false} context={tree.context} />
      ))}
    </ul>
  )
}

export default Tree
