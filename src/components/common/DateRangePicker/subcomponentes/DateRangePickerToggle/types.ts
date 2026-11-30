import type { ButtonHTMLAttributes } from 'react'

export interface DateRangePickerToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> {
  disabled?: boolean | undefined
}
