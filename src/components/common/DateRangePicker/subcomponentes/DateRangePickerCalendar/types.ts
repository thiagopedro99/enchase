import type { DateRange } from '@utils/calendarDate.ts'

export type RangePart = 'start' | 'middle' | 'end' | 'single'

export interface DateRangePickerCalendarProps {
  range: DateRange
  min?: string | undefined
  max?: string | undefined
  isDateDisabled?: ((date: string) => boolean) | undefined
  firstDayOfWeek?: number | undefined
  locale?: string | undefined
  autoFocus: boolean
  onSelect: (date: string) => DateRange
}

export type RangeCalendarOptions = {
  range: DateRange
  min: string | undefined
  max: string | undefined
  isDateDisabled: ((date: string) => boolean) | undefined
}
