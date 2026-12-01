import { memo, useCallback, useId, useSyncExternalStore } from 'react'

import { activeBit, checkedBit, itemStateOf, mixedBit, openBit } from '../../treeStore.ts'
import { ChevronRightIcon } from '../../../Icon/icons/ChevronRightIcon.tsx'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { TreeNodeProps } from './types.ts'
import type { CSSProperties, MouseEvent } from 'react'

const filled = (node: unknown) => node !== undefined && node !== null && node !== false && node !== ''

export const TreeNode = memo(({ item, level, posinset, setsize, inheritedDisabled, context }: TreeNodeProps) => {
  const { store, mode, register, toggleOpen, activate } = context
  const { value, children } = item
  const snapshot = () => itemStateOf(store.get(), value)
  const state = useSyncExternalStore(store.subscribe, snapshot, snapshot)
  const labelId = useId()
  const owner = useCallback((element: HTMLLIElement | null) => (element ? register(value, element) : undefined), [register, value])
  const opens = children !== undefined
  const open = (state & openBit) !== 0
  const mark = (state & checkedBit) !== 0 ? 'true' : (state & mixedBit) !== 0 ? 'mixed' : 'false'
  const disabled = inheritedDisabled || item.disabled === true

  const click = (event: MouseEvent<HTMLLIElement>) => {
    const target = event.target as Element
    const group = target.closest('[role="group"]')

    if (target.closest('[role="treeitem"]') !== event.currentTarget || (group && event.currentTarget.contains(group))) return

    if (opens && target.closest('[data-slot="tree-toggle"]')) toggleOpen(value)
    else activate(value)
  }

  return (
    <li
      ref={owner}
      role="treeitem"
      onClick={click}
      {...slot('tree', 'item')}
      className={styles.node}
      style={{ '--tree-level': level - 1 } as CSSProperties}
      tabIndex={(state & activeBit) !== 0 ? 0 : -1}
      aria-labelledby={labelId}
      aria-level={level}
      aria-setsize={setsize}
      aria-posinset={posinset}
      aria-expanded={opens ? open : undefined}
      aria-disabled={disabled ? 'true' : undefined}
      aria-selected={mode === 'single' ? mark === 'true' : undefined}
      aria-checked={mode === 'multiple' ? (mark === 'mixed' ? 'mixed' : mark === 'true') : undefined}
      data-level={level}
      data-expanded={opens && open ? '' : undefined}
      data-selected={mode === 'single' && mark === 'true' ? '' : undefined}
      data-checked={mode === 'multiple' && mark !== 'false' ? mark : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      <div {...slot('tree', 'row')} className={styles.row}>
        {opens ? (
          <span {...slot('tree', 'toggle')} className={styles.toggle} aria-hidden="true">
            <span className={styles.chevron}>
              <ChevronRightIcon />
            </span>
          </span>
        ) : (
          <span className={styles.spacer} aria-hidden="true" />
        )}

        {mode === 'multiple' && (
          <span {...slot('tree', 'checkbox')} className={styles.checkbox} aria-hidden="true">
            <span className={styles.mark} />
          </span>
        )}

        {filled(item.icon) && (
          <span {...slot('tree', 'icon')} className={styles.icon} aria-hidden="true">
            {item.icon}
          </span>
        )}

        <span {...slot('tree', 'label')} id={labelId} className={styles.label}>
          {item.label}
        </span>

        {mode === 'single' && mark === 'true' && <span {...slot('tree', 'indicator')} className={styles.indicator} aria-hidden="true" />}
      </div>

      {open && children !== undefined && children.length > 0 && (
        <ul role="group" {...slot('tree', 'group')} className={styles.group}>
          {children.map((child, index) => (
            <TreeNode key={child.value} item={child} level={level + 1} posinset={index + 1} setsize={children.length} inheritedDisabled={disabled} context={context} />
          ))}
        </ul>
      )}
    </li>
  )
})

export default TreeNode
