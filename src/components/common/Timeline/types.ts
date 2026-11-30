import type { HTMLAttributes, ReactNode, Ref } from 'react'

export type TimelineLayout = 'stacked' | 'split'

export type TimelineSize = 'sm' | 'md'

export type TimelineTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info'

export type TimelineTitleTag = 'p' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

export interface TimelineItem {
  value?: string | undefined
  title: ReactNode
  description?: ReactNode | undefined
  time?: ReactNode | undefined
  icon?: ReactNode | undefined
  tone?: TimelineTone | undefined
  current?: boolean | undefined
  content?: ReactNode | undefined
}

export interface TimelineProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  items: TimelineItem[]
  layout?: TimelineLayout | undefined
  size?: TimelineSize | undefined
  titleAs?: TimelineTitleTag | undefined
  ariaLabel?: string | undefined
  ref?: Ref<HTMLOListElement> | undefined
}
