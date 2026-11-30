import type { HTMLAttributes, ReactNode, Ref } from 'react'
import type { StepperLabels } from './locales.ts'

export type StepperOrientation = 'horizontal' | 'vertical'

export type StepperSize = 'sm' | 'md'

export type StepperStepState = 'complete' | 'current' | 'upcoming'

export interface StepperStep {
  value: string
  label: ReactNode
  description?: ReactNode | undefined
  optional?: boolean | undefined
  error?: boolean | undefined
  disabled?: boolean | undefined
}

export interface StepperProps extends Omit<HTMLAttributes<HTMLElement>, 'defaultValue' | 'children' | 'onChange'> {
  steps: StepperStep[]
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  linear?: boolean | undefined
  orientation?: StepperOrientation | undefined
  size?: StepperSize | undefined
  ariaLabel?: string | undefined
  labels?: Partial<StepperLabels> | undefined
  ref?: Ref<HTMLElement> | undefined
}

export interface UseStepperOptions {
  steps: StepperStep[]
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  linear: boolean
  labels?: Partial<StepperLabels> | undefined
}

export interface StepperItemView {
  step: StepperStep
  index: number
  state: StepperStepState
  trigger: boolean
  select: () => void
}

export interface UseStepperReturn {
  items: StepperItemView[]
  currentIndex: number
  total: number
  labels: StepperLabels
}
