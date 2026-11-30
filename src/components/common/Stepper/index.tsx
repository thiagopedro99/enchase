import { StepperItem } from './subcomponentes/StepperItem/index.tsx'
import { defaultLinear, defaultOrientation, defaultSize } from './defaultData.ts'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import { useStepper } from './useStepper.ts'
import styles from './styles.module.css'

import type { StepperProps } from './types.ts'
import type { CSSProperties } from 'react'

export const Stepper = ({ steps, value, defaultValue, onValueChange, linear = defaultLinear, orientation = defaultOrientation, size = defaultSize, ariaLabel, labels: labelOverrides, ...props }: StepperProps) => {
  const stepper = useStepper({ steps, value, defaultValue, onValueChange, linear, labels: labelOverrides })

  const own = {
    ...slot('stepper'),
    className: styles.stepper,
    style: { '--stepper-count': steps.length } as CSSProperties,
    'data-orientation': orientation,
    'data-size': size,
    'aria-label': ariaLabel ?? stepper.labels.steps
  }

  if (steps.length === 0) return null

  return (
    <nav {...mergeProps(own, props)}>
      <ol {...slot('stepper', 'list')} className={styles.list}>
        {stepper.items.map((view) => (
          <StepperItem key={view.step.value} view={view} labels={stepper.labels} last={view.index === stepper.total - 1} />
        ))}
      </ol>

      {stepper.currentIndex >= 0 && (
        <p {...slot('stepper', 'summary')} className={styles.summary}>
          {stepper.labels.stepOf(stepper.currentIndex + 1, stepper.total)}
        </p>
      )}
    </nav>
  )
}

export default Stepper
