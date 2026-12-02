import type { BadgeProps } from 'enchase'

export const metrics: { id: 'revenue' | 'users' | 'uptime'; variant: NonNullable<BadgeProps['variant']>; progress: number }[] = [
  { id: 'revenue', variant: 'success', progress: 78 },
  { id: 'users', variant: 'info', progress: 64 },
  { id: 'uptime', variant: 'neutral', progress: 99 }
]
