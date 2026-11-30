import { mergeProps, slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { ExpandToggleProps } from './types.ts'

export const ExpandToggle = ({ expanded, controls, ...props }: ExpandToggleProps) => {
  const own = { ...slot('table', 'expand-toggle'), type: 'button' as const, className: styles.toggle, 'aria-expanded': expanded, 'aria-controls': controls }

  return (
    <button {...mergeProps(own, props)}>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...slot('table', 'expand-icon')}>
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  )
}

export default ExpandToggle
