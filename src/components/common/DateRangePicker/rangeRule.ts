import { compareDates, formatIsoDate, parseIsoDate } from '@utils/calendarDate.ts'

import type { DateRange } from '@utils/calendarDate.ts'

const read = (text: string | null | undefined) => (text ? parseIsoDate(text) : null)

export const normalizeRange = (range: DateRange | null | undefined): DateRange => {
  const start = read(range?.start)
  const end = read(range?.end)

  if (!start || !end) {
    const single = start ?? end

    return { start: single ? formatIsoDate(single) : null, end: null }
  }

  const ordered = compareDates(start, end) <= 0

  return { start: formatIsoDate(ordered ? start : end), end: formatIsoDate(ordered ? end : start) }
}

export const applyDate = (range: DateRange, date: string): DateRange => {
  if (range.start === null || range.end !== null) return { start: date, end: null }

  return date >= range.start ? { start: range.start, end: date } : { start: date, end: null }
}

export const applyTypedDate = (range: DateRange, edge: 'start' | 'end', date: string): DateRange => {
  if (edge === 'start') return range.end !== null && date > range.end ? { start: date, end: null } : { start: date, end: range.end }

  return range.start === null || date < range.start ? { start: date, end: null } : { start: range.start, end: date }
}

export const sameRange = (first: DateRange, second: DateRange) => first.start === second.start && first.end === second.end
