import type { FieldVariant, LabelPlacement } from '@styles/tokens/types.ts'
import type { DateRangePickerLabels } from './locales.ts'
import type { PortalContainer } from '@utils/portalContainer.ts'
import type { MotionOverride } from '@motion/types.ts'
import type { CSSProperties, Ref } from 'react'
import type { DateRange } from '@utils/calendarDate.ts'

export type { DateRange }

export interface DateRangePickerProps {
  value?: DateRange | undefined
  defaultValue?: DateRange | undefined
  onValueChange?: ((range: DateRange) => void) | undefined
  min?: string | undefined
  max?: string | undefined
  isDateDisabled?: ((date: string) => boolean) | undefined
  firstDayOfWeek?: number | undefined
  locale?: string | undefined
  label?: string | undefined
  ariaLabel?: string | undefined
  labelPlacement?: LabelPlacement | undefined
  variant?: FieldVariant | undefined
  error?: string | undefined
  helperText?: string | undefined
  required?: boolean | undefined
  fullWidth?: boolean | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
  open?: boolean | undefined
  defaultOpen?: boolean | undefined
  onOpenChange?: ((open: boolean) => void) | undefined
  container?: PortalContainer | undefined
  animation?: MotionOverride | undefined
  id?: string | undefined
  startName?: string | undefined
  endName?: string | undefined
  form?: string | undefined
  labels?: Partial<DateRangePickerLabels> | undefined
  wrapperClassName?: string | undefined
  wrapperStyle?: CSSProperties | undefined
  popupClassName?: string | undefined
  popupStyle?: CSSProperties | undefined
  ref?: Ref<HTMLInputElement> | undefined
  endRef?: Ref<HTMLInputElement> | undefined
}
