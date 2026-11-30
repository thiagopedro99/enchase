import { CalendarIcon } from '../../../Icon/icons/CalendarIcon.tsx'
import { useUIConfig } from '@hooks/useUIConfig.ts'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { DateRangePickerToggleProps } from './types.ts'

export const DateRangePickerToggle = ({ disabled, ...props }: DateRangePickerToggleProps) => {
  const { labels } = useUIConfig()

  return (
    <button type="button" className={styles.toggle} aria-label={labels.openCalendar} disabled={disabled} {...props} {...slot('date-range-picker', 'toggle')}>
      <CalendarIcon size={20} />
    </button>
  )
}

export default DateRangePickerToggle
