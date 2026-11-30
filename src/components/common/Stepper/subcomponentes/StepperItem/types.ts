import type { StepperItemView } from '../../types.ts'
import type { StepperLabels } from '../../locales.ts'

export interface StepperItemProps {
  view: StepperItemView
  labels: StepperLabels
  last: boolean
}
