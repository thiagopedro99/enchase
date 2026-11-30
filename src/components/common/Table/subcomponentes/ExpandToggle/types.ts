import type { ButtonHTMLAttributes } from 'react'

export interface ExpandToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  expanded: boolean
  label: string | undefined
  controls?: string | undefined
  labelledBy?: string | undefined
}
