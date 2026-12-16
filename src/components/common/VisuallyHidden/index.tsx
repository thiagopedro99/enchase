import { defaultTag } from './defaultData.ts'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { HTMLAttributes } from 'react'
import type { VisuallyHiddenProps } from './types.ts'

export const VisuallyHidden = ({ as: Tag = defaultTag, children, ...props }: VisuallyHiddenProps) => {
  const own = { ...slot('visually-hidden'), className: styles.hidden }

  return <Tag {...(mergeProps(own, props) as HTMLAttributes<HTMLElement>)}>{children}</Tag>
}

export default VisuallyHidden
