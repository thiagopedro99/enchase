export type StepperLabels = {
  steps: string
  complete: string
  current: string
  upcoming: string
  optional: string
  error: string
  stepOf: (position: number, total: number) => string
}

export const stepperEn: StepperLabels = {
  steps: 'Steps',
  complete: 'complete',
  current: 'current',
  upcoming: 'to do',
  optional: 'optional',
  error: 'with error',
  stepOf: (position, total) => `Step ${position} of ${total}`
}

export const stepperLabelsFor = (localized: Partial<StepperLabels> | undefined, overrides: Partial<StepperLabels> | undefined): StepperLabels => ({
  ...stepperEn,
  ...localized,
  ...overrides
})
