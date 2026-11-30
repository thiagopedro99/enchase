import { useState } from 'react'

import { Calendar } from '../../../DatePicker/subcomponentes/Calendar/index.tsx'
import { usePopoverControl } from '../../../Popover/popoverControl.ts'
import { formatIsoDate, todayDate } from '@utils/calendarDate.ts'
import { useRangeCalendar } from './useRangeCalendar.ts'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { DateRangePickerCalendarProps } from './types.ts'

export const DateRangePickerCalendar = ({ range, min, max, isDateDisabled, firstDayOfWeek, locale, autoFocus, onSelect }: DateRangePickerCalendarProps) => {
  const control = usePopoverControl()
  const [today] = useState(() => formatIsoDate(todayDate()))
  const calendar = useRangeCalendar({ range, min, max, isDateDisabled })

  const select = (date: string) => {
    if (onSelect(date).end !== null) control?.close()
  }

  return (
    <div className={styles.calendar} {...slot('date-range-picker', 'calendar')}>
      <Calendar
        today={today}
        value={range.start}
        min={min}
        max={max}
        isDateDisabled={isDateDisabled}
        firstDayOfWeek={firstDayOfWeek}
        locale={locale}
        autoFocus={autoFocus}
        dayProps={calendar.dayProps}
        gridProps={calendar.gridProps}
        onSelect={select}
      />
    </div>
  )
}

export default DateRangePickerCalendar
