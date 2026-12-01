import { useId, useRef } from 'react'

import { VisuallyHidden } from '../../../VisuallyHidden/index.tsx'
import { useColumnFloor } from './useColumnFloor.ts'
import { useResizeHandle } from './useResizeHandle.ts'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { TableColumnFloorProps, TableResizeHandleProps } from './types.ts'

export const TableColumnFloor = ({ width }: TableColumnFloorProps) => {
  const ref = useRef<HTMLSpanElement>(null)

  useColumnFloor(ref, width)

  return <span ref={ref} hidden {...slot('table-resize-floor')} />
}

export const TableResizeHandle = ({ width, bounds, labels, freeze, onCommit, onReset }: TableResizeHandleProps) => {
  const nameId = useId()
  const hintId = useId()
  const handle = useResizeHandle({ width, bounds, freeze, onCommit, onReset })
  const picking = handle.mode === 'pick'

  return (
    <>
      <div
        ref={handle.ref}
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-valuenow={handle.now}
        aria-valuemin={bounds.min}
        aria-valuemax={bounds.max}
        aria-labelledby={handle.labelId ? `${nameId} ${handle.labelId}` : nameId}
        aria-describedby={picking ? hintId : undefined}
        className={styles.handle}
        data-state={handle.mode === 'idle' ? undefined : 'active'}
        data-pointer-focus={handle.pointerFocus ? '' : undefined}
        {...slot('table-resize-handle')}
        {...handle.handlers}
      >
        <span id={nameId} hidden>
          {labels.resize}
        </span>
      </div>

      <VisuallyHidden id={hintId} role="status">
        {picking ? labels.pick : null}
      </VisuallyHidden>
    </>
  )
}

export default TableResizeHandle
