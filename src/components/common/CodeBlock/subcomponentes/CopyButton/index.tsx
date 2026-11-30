import { AlertTriangleIcon } from '../../../Icon/icons/AlertTriangleIcon.tsx'
import { CheckIcon } from '../../../Icon/icons/CheckIcon.tsx'
import { CopyIcon } from '../../icons.tsx'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { CopyButtonProps } from './types.ts'

const icons = { idle: CopyIcon, copied: CheckIcon, failed: AlertTriangleIcon }

export const CopyButton = ({ status, label, onCopy }: CopyButtonProps) => {
  const StatusIcon = icons[status]

  return (
    <button type="button" {...slot('code-block', 'copy')} className={styles.copy} aria-label={label} data-state={status} onClick={onCopy}>
      <StatusIcon size={18} />
    </button>
  )
}

export default CopyButton
