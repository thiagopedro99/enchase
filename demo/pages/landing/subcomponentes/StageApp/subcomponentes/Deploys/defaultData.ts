import type { BadgeProps } from 'enchase'
import type { Deploy } from './types.ts'

export const deploys: Deploy[] = [
  { id: 'd1', name: 'atlas-web', status: 'live', author: 'Ana Ribeiro' },
  { id: 'd2', name: 'atlas-api', status: 'building', author: 'Caio Lima' },
  { id: 'd3', name: 'atlas-docs', status: 'live', author: 'Bia Santos' },
  { id: 'd4', name: 'atlas-jobs', status: 'failed', author: 'Davi Moura' }
]

export const variants: Record<Deploy['status'], NonNullable<BadgeProps['variant']>> = {
  live: 'success',
  building: 'info',
  failed: 'error'
}

export const periodIds = ['day', 'week', 'month'] as const

export const defaultPeriod = 'week'
