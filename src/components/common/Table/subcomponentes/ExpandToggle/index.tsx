import { useId } from 'react'

import { VisuallyHidden } from '../../../VisuallyHidden/index.tsx'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { ExpandToggleProps } from './types.ts'

export const ExpandToggle = ({ expanded, label, controls, labelledBy, ...props }: ExpandToggleProps) => {
  const labelId = useId()
  const own = { ...slot('table', 'expand-toggle'), type: 'button' as const, className: styles.toggle, 'aria-expanded': expanded, 'aria-controls': controls, 'aria-labelledby': labelledBy ? `${labelId} ${labelledBy}` : undefined }

  return (
    <button {...mergeProps(own, props)}>
      <VisuallyHidden id={labelId}>{label}</VisuallyHidden>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...slot('table', 'expand-icon')}>
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  )
}

export default ExpandToggle
