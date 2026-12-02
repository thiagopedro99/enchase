import type { Language } from '../../language.ts'

const dayOf = (iso: string) => new Date(`${iso}T00:00:00Z`)

export const longDate = (iso: string, language: Language) => new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(dayOf(iso))

export const shortDate = (iso: string, language: Language) =>
  new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short', timeZone: 'UTC' })
    .formatToParts(dayOf(iso))
    .filter(({ type }) => type === 'day' || type === 'month')
    .map(({ value }) => value.replace(/\.$/, ''))
    .join(' ')
