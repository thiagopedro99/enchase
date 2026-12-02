import { useMemo } from 'react'

import { useControllableState } from '@hooks/useControllableState.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'
import { stepperLabelsFor } from './locales.ts'

import type { StepperStepState, UseStepperOptions, UseStepperReturn } from './types.ts'

const stateAt = (index: number, currentIndex: number): StepperStepState => {
  if (currentIndex < 0) return 'upcoming'
  if (index < currentIndex) return 'complete'

  return index === currentIndex ? 'current' : 'upcoming'
}

export const useStepper = ({ steps, value, defaultValue, onValueChange, linear, labels: labelOverrides }: UseStepperOptions): UseStepperReturn => {
  const { experimental } = useUIConfig()
  const labels = useMemo(() => stepperLabelsFor(experimental?.stepper, labelOverrides), [experimental?.stepper, labelOverrides])
  const [current, setCurrent] = useControllableState<string>(value, defaultValue ?? steps[0]?.value ?? '', onValueChange)
  const currentIndex = steps.findIndex((step) => step.value === current)
  const interactive = onValueChange !== undefined

  const items = steps.map((step, index) => {
    const state = stateAt(index, currentIndex)
    const reachable = state === 'complete' || (state === 'upcoming' && !linear)

    return { step, index, state, trigger: interactive && reachable, select: () => setCurrent(step.value) }
  })

  return { items, currentIndex, total: steps.length, labels }
}
