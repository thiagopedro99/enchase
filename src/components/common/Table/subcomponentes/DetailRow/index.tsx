import { mergeProps, slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { DetailRowProps } from './types.ts'

export const DetailRow = ({ colSpan, children, ...props }: DetailRowProps) => (
  <tr {...mergeProps({ ...slot('table', 'detail'), className: styles.detail }, props)}>
    <td colSpan={colSpan} className={styles.cell} {...slot('table', 'detail-cell')}>
      <div className={styles.content} {...slot('table', 'detail-content')}>
        {children}
      </div>
    </td>
  </tr>
)

export default DetailRow
