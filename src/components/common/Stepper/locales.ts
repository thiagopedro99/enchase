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

export const stepperPtBR: StepperLabels = {
  steps: 'Etapas',
  complete: 'concluída',
  current: 'atual',
  upcoming: 'a fazer',
  optional: 'opcional',
  error: 'com erro',
  stepOf: (position, total) => `Etapa ${position} de ${total}`
}

export const stepperLabelsFor = (locale: string, overrides: Partial<StepperLabels> | undefined): StepperLabels => ({
  ...(locale === 'pt-BR' ? stepperPtBR : stepperEn),
  ...overrides
})
