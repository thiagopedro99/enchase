import { useState } from 'react'

import { isWithin, parseIsoDate } from '@utils/calendarDate.ts'

import type { FocusEvent, PointerEvent } from 'react'
import type { RangeCalendarOptions, RangePart } from './types.ts'

const read = (text: string | null | undefined) => (text ? parseIsoDate(text) : null)

const dateOf = (target: EventTarget) => (target as Element).closest<HTMLElement>('[data-date]')?.dataset.date ?? null

export const useRangeCalendar = ({ range, min, max, isDateDisabled }: RangeCalendarOptions) => {
  const [hovered, setHovered] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const { start, end } = range
  const earliest = read(min)
  const latest = read(max)
  const pending = start !== null && end === null

  const isDisabled = (date: string) => {
    const parsed = read(date)

    return !parsed || !isWithin(parsed, earliest, latest) || isDateDisabled?.(date) === true
  }

  const partOf = (date: string): RangePart | null => {
    if (start === null) return null
    if (end === null) return date === start ? 'start' : null
    if (date === start) return start === end ? 'single' : 'start'
    if (date === end) return 'end'

    return date > start && date < end ? 'middle' : null
  }

  const candidate = pending ? (hovered ?? focus) : null
  const previewEnd = start !== null && candidate !== null && candidate > start && !isDisabled(candidate) ? candidate : null

  const previewOf = (date: string): Exclude<RangePart, 'single'> | null => {
    if (start === null || previewEnd === null) return null
    if (date === start) return 'start'
    if (date === previewEnd) return 'end'

    return date > start && date < previewEnd ? 'middle' : null
  }

  return {
    dayProps: (date: string) => ({ 'aria-selected': partOf(date) !== null, 'data-range': partOf(date) ?? undefined, 'data-range-preview': previewOf(date) ?? undefined }),
    gridProps: {
      'data-range-pending': pending ? '' : undefined,
      onPointerOver: (event: PointerEvent<HTMLTableElement>) => {
        if (event.pointerType !== 'touch') setHovered(dateOf(event.target))
      },
      onPointerLeave: () => setHovered(null),
      onFocus: (event: FocusEvent<HTMLTableElement>) => {
        setHovered(null)
        setFocus(dateOf(event.target))
      },
      onBlur: (event: FocusEvent<HTMLTableElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(null)
      }
    }
  }
}
