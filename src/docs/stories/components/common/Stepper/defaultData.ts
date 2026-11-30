import type { StepperStep } from 'enchase/experimental/stepper'

export const defaultLinear = true

export const defaultOrientation = 'horizontal'

export const defaultSize = 'md'

export const orientations = ['horizontal', 'vertical'] as const

export const sizes = ['sm', 'md'] as const

export const checkoutSteps: StepperStep[] = [
  { value: 'cart', label: 'Cart' },
  { value: 'shipping', label: 'Shipping' },
  { value: 'payment', label: 'Payment' },
  { value: 'review', label: 'Review' }
]

export const describedSteps: StepperStep[] = [
  { value: 'account', label: 'Account', description: 'Email and password' },
  { value: 'profile', label: 'Profile', description: 'Name and photo' },
  { value: 'plan', label: 'Plan', description: 'Pick what fits your team' },
  { value: 'review', label: 'Review', description: 'Check everything before you finish' }
]

export const importSteps: StepperStep[] = [
  { value: 'upload', label: 'Upload the file' },
  { value: 'map', label: 'Map the columns' },
  { value: 'validate', label: 'Fix the errors' },
  { value: 'confirm', label: 'Confirm the import' },
  { value: 'done', label: 'Done' }
]

export const withErrorSteps = (steps: StepperStep[], errorValue: string): StepperStep[] => steps.map((step) => (step.value === errorValue ? { ...step, error: true } : step))

export const wizardSteps: StepperStep[] = [
  { value: 'account', label: 'Account', description: 'Your email' },
  { value: 'profile', label: 'Profile', description: 'Your name' },
  { value: 'plan', label: 'Plan', description: 'Your team size', optional: true },
  { value: 'review', label: 'Review' }
]

export const teamSizes = [
  { value: 'solo', label: 'Just me' },
  { value: 'small', label: '2 to 10 people' },
  { value: 'large', label: 'More than 10 people' }
]

export const spanishLabels = {
  steps: 'Pasos',
  complete: 'completado',
  current: 'actual',
  upcoming: 'pendiente',
  optional: 'opcional',
  error: 'con error',
  stepOf: (position: number, total: number) => `Paso ${position} de ${total}`
}
