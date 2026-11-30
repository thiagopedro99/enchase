import type { ButtonHTMLAttributes } from 'react'

export interface ExpandToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  expanded: boolean
  controls?: string | undefined
}
