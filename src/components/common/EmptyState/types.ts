import type { HTMLAttributes, ReactNode, Ref } from 'react'

export type EmptyStateSize = 'sm' | 'md' | 'lg'

export type EmptyStateAlign = 'center' | 'start'

export type EmptyStateTitleTag = 'p' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  title: ReactNode
  description?: ReactNode | undefined
  icon?: ReactNode | undefined
  actions?: ReactNode | undefined
  size?: EmptyStateSize | undefined
  align?: EmptyStateAlign | undefined
  titleAs?: EmptyStateTitleTag | undefined
  ref?: Ref<HTMLDivElement> | undefined
}
