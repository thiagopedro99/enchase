import { mergeProps, slot } from '@utils/mergeProps.ts'
import { defaultAlign, defaultSize, defaultTitleAs } from './defaultData.ts'
import styles from './styles.module.css'

import type { ReactNode } from 'react'
import type { EmptyStateProps } from './types.ts'

const filled = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== ''

export const EmptyState = ({ title, description, icon, actions, size = defaultSize, align = defaultAlign, titleAs: Title = defaultTitleAs, ...props }: EmptyStateProps) => {
  const own = {
    ...slot('empty-state'),
    className: styles.emptyState,
    'data-size': size,
    'data-align': align
  }

  return (
    <div {...mergeProps(own, props)}>
      {filled(icon) && (
        <span {...slot('empty-state', 'icon')} className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}

      <Title {...slot('empty-state', 'title')} className={styles.title}>
        {title}
      </Title>

      {filled(description) && (
        <div {...slot('empty-state', 'description')} className={styles.description}>
          {description}
        </div>
      )}

      {filled(actions) && (
        <div {...slot('empty-state', 'actions')} className={styles.actions}>
          {actions}
        </div>
      )}
    </div>
  )
}

export default EmptyState
