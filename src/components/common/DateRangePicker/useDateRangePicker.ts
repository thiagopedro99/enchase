import { useMemo, useRef, useState } from 'react'

import { applyDate, applyTypedDate, normalizeRange, sameRange } from './rangeRule.ts'
import { formatIsoDate, isWithin, parseIsoDate } from '@utils/calendarDate.ts'
import { useControllableState } from '@hooks/useControllableState.ts'
import { dateRangePickerLabelsFor } from './locales.ts'
import { createDateFormat } from '@utils/dateFormat.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'

import type { ChangeEvent, KeyboardEvent } from 'react'
import type { CalendarDate, DateRange } from '@utils/calendarDate.ts'
import type { DateFormatter } from '@utils/dateFormat.ts'
import type { DateRangePickerLabels } from './locales.ts'

export type DateRangeEdge = 'start' | 'end'

export type DateRangePickerOptions = {
  value: DateRange | undefined
  defaultValue: DateRange
  onValueChange: ((range: DateRange) => void) | undefined
  min: string | undefined
  max: string | undefined
  isDateDisabled: ((date: string) => boolean) | undefined
  locale: string | undefined
  disabled: boolean | undefined
  readOnly: boolean | undefined
  open: boolean | undefined
  defaultOpen: boolean
  onOpenChange: ((open: boolean) => void) | undefined
  labels: Partial<DateRangePickerLabels> | undefined
}

type Draft = { source: string | null; format: DateFormatter; text: string; dirty: boolean }

const edges: DateRangeEdge[] = ['start', 'end']

const read = (text: string | null | undefined) => (text ? parseIsoDate(text) : null)

export const useDateRangePicker = ({ value, defaultValue, onValueChange, min, max, isDateDisabled, locale: localeOverride, disabled, readOnly, open, defaultOpen, onOpenChange, labels: labelOverrides }: DateRangePickerOptions) => {
  const { locale, experimental } = useUIConfig()
  const tag = localeOverride || locale
  const format = useMemo(() => createDateFormat(tag), [tag])
  const labels = dateRangePickerLabelsFor(experimental?.dateRangePicker, labelOverrides)
  const [current, setCurrent] = useControllableState<DateRange>(value, defaultValue, onValueChange)
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange)
  const range = normalizeRange(current)
  const earliest = read(min)
  const latest = read(max)
  const inert = !!(disabled || readOnly)
  const shown = isOpen && !inert
  const show = (iso: string | null) => {
    const date = read(iso)

    return date ? format.format(date) : ''
  }
  const draftOf = (edge: DateRangeEdge, source: DateRange): Draft => ({ source: source[edge], format, text: show(source[edge]), dirty: false })
  const [drafts, setDrafts] = useState<Record<DateRangeEdge, Draft>>(() => ({ start: draftOf('start', range), end: draftOf('end', range) }))
  const [announcement, setAnnouncement] = useState('')
  const session = useRef({ shown, focus: false })
  const outdated = (edge: DateRangeEdge) => drafts[edge].source !== range[edge] || drafts[edge].format !== format

  if (edges.some(outdated)) setDrafts({ start: outdated('start') ? draftOf('start', range) : drafts.start, end: outdated('end') ? draftOf('end', range) : drafts.end })

  if (session.current.shown !== shown) session.current = { shown, focus: shown }

  const allowed = (date: CalendarDate) => isWithin(date, earliest, latest) && isDateDisabled?.(formatIsoDate(date)) !== true

  const longDate = (iso: string | null) => {
    const date = read(iso)

    return date ? format.fullDate(date) : ''
  }

  const commitRange = (next: DateRange) => {
    if (sameRange(next, range)) return

    setCurrent(next)
    setAnnouncement(next.end === null ? '' : labels.rangeSelected(longDate(next.start), longDate(next.end)))
  }

  const choose = (date: string) => {
    const next = applyDate(range, date)

    commitRange(next)

    return next
  }

  const commitText = (edge: DateRangeEdge) => {
    if (!drafts[edge].dirty) return

    const text = drafts[edge].text.trim()

    setDrafts({ ...drafts, [edge]: draftOf(edge, range) })

    if (text === '') return commitRange(edge === 'start' ? { start: null, end: null } : { start: range.start, end: null })

    const parsed = format.parse(text)

    if (parsed === null || !allowed(parsed)) return

    const iso = formatIsoDate(parsed)

    if (iso !== range[edge]) commitRange(applyTypedDate(range, edge, iso))
  }

  const restore = () => {
    const initial = normalizeRange(defaultValue)

    setAnnouncement('')
    setDrafts({ start: draftOf('start', initial), end: draftOf('end', initial) })
    if (!sameRange(initial, range)) setCurrent(initial)
  }

  const fieldProps = (edge: DateRangeEdge) => ({
    value: drafts[edge].text,
    onChange: (event: ChangeEvent<HTMLInputElement>) => setDrafts({ ...drafts, [edge]: { ...drafts[edge], text: event.target.value, dirty: true } }),
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Enter' || event.nativeEvent.isComposing || inert) return

      commitText(edge)
      setOpen(false)
    },
    onBlur: () => commitText(edge)
  })

  return {
    range,
    labels,
    inert,
    shown,
    autoFocus: session.current.focus,
    announcement,
    filled: drafts.start.text !== '' || drafts.end.text !== '',
    hiddenValues: { start: range.start ?? '', end: range.end ?? '' },
    setOpen,
    choose,
    restore,
    fieldProps
  }
}
