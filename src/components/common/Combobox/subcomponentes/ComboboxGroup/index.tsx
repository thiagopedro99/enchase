import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { ComboboxGroupProps } from './types.ts'

export const ComboboxGroup = ({ id, label, children }: ComboboxGroupProps) => (
  <div role="group" aria-labelledby={id} className={styles.group} {...slot('combobox', 'group')}>
    <div id={id} className={styles.label} {...slot('combobox', 'group-label')}>
      {label}
    </div>

    {children}
  </div>
)

export default ComboboxGroup
