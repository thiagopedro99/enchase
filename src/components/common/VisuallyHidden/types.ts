import type { HTMLAttributes, Ref } from 'react'

export type VisuallyHiddenTag = 'span' | 'div'

export interface VisuallyHiddenProps extends HTMLAttributes<HTMLElement> {
  as?: VisuallyHiddenTag | undefined
  ref?: Ref<HTMLElement> | undefined
}
