import { statuses } from './defaultData.ts'

import type { Column, Filters, Suggestion } from './types.ts'
import type { Language } from '../../language.ts'

const day = 24 * 60 * 60 * 1000

const month = 30

const year = 365

const formatters = new Map<string, Intl.RelativeTimeFormat>()

const relativeOf = (language: Language, numeric: 'always' | 'auto') => {
  const key = `${language}:${numeric}`
  const found = formatters.get(key) ?? new Intl.RelativeTimeFormat(language, { numeric })

  formatters.set(key, found)

  return found
}

export const ageOf = (createdAt: string, language: Language, now = Date.now()) => {
  const days = Math.max(0, Math.floor((now - new Date(createdAt).getTime()) / day))
  const relative = relativeOf(language, 'always')

  if (days === 0) return relativeOf(language, 'auto').format(0, 'day')
  if (days < month) return relative.format(-days, 'day')
  if (days < year) return relative.format(-Math.floor(days / month), 'month')

  return relative.format(-Math.floor(days / year), 'year')
}

const matches = ({ title, text, area = '' }: Suggestion, term: string) => term === '' || `${title} ${text} ${area}`.toLowerCase().includes(term)

export const columnsOf = (items: Suggestion[], { query, kind, sort }: Filters): Column[] => {
  const term = query.trim().toLowerCase()
  const shown = items
    .filter((item) => kind === 'todos' || item.kind === kind)
    .filter((item) => matches(item, term))
    .sort((a, b) => (sort === 'votos' ? b.votes - a.votes || b.id - a.id : b.createdAt.localeCompare(a.createdAt)))

  return statuses.map((value) => ({ value, items: shown.filter((item) => item.status === value) }))
}

export const totalOf = (columns: Column[]) => columns.reduce((sum, { items }) => sum + items.length, 0)
