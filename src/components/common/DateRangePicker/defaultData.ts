import type { PlacementInput } from '../../../positioning/index.ts'
import type { FieldVariant } from '@styles/tokens/types.ts'
import type { DateRange } from '@utils/calendarDate.ts'

export const defaultValue: DateRange = { start: null, end: null }

export const defaultFullWidth = false

export const defaultOpen = false

export const popupPlacement: PlacementInput = 'bottom-start'

export const popupOffset = 4

export const defaultVariant: FieldVariant = 'outlined'

export const rangeSeparator = '–'
