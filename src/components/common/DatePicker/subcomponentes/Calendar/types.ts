import type { HTMLAttributes } from 'react'

export type CalendarAttributes<Element> = HTMLAttributes<Element> & { [attribute: `data-${string}`]: string | undefined }

export interface CalendarProps {
  today: string
  value?: string | null | undefined
  min?: string | undefined
  max?: string | undefined
  isDateDisabled?: ((date: string) => boolean) | undefined
  firstDayOfWeek?: number | undefined
  locale?: string | undefined
  autoFocus?: boolean | undefined
  dayProps?: ((date: string) => CalendarAttributes<HTMLTableCellElement>) | undefined
  gridProps?: CalendarAttributes<HTMLTableElement> | undefined
  onSelect: (date: string) => void
}
