import { AlertTriangleIcon } from '../../../Icon/icons/AlertTriangleIcon.tsx'
import { VisuallyHidden } from '../../../VisuallyHidden/index.tsx'
import { CheckIcon } from '../../../Icon/icons/CheckIcon.tsx'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { StepperItemProps } from './types.ts'

const filled = (node: unknown) => node !== undefined && node !== null && node !== false && node !== ''

export const StepperItem = ({ view, labels, last }: StepperItemProps) => {
  const { step, index, state, trigger, select } = view
  const statuses = [labels[state], ...(step.error ? [labels.error] : [])]
  const disabled = step.disabled === true

  const content = (
    <>
      <span {...slot('stepper', 'marker')} className={styles.marker} aria-hidden="true">
        {step.error ? <AlertTriangleIcon /> : state === 'complete' ? <CheckIcon /> : index + 1}
      </span>

      <span className={styles.text}>
        <span {...slot('stepper', 'label')} className={styles.label}>
          <span className={styles.name}>{step.label}</span>
          {step.optional && (
            <>
              {' '}
              <span {...slot('stepper', 'optional')} className={styles.optional}>
                ({labels.optional})
              </span>
            </>
          )}
          <VisuallyHidden>, {statuses.join(', ')}</VisuallyHidden>
        </span>
        {filled(step.description) && (
          <>
            {' '}
            <span {...slot('stepper', 'description')} className={styles.description}>
              {step.description}
            </span>
          </>
        )}
      </span>
    </>
  )

  return (
    <li
      {...slot('stepper', 'step')}
      className={styles.step}
      data-state={state}
      data-error={step.error ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      aria-current={state === 'current' ? 'step' : undefined}
    >
      {trigger ? (
        <button type="button" {...slot('stepper', 'trigger')} className={styles.item} disabled={disabled} onClick={select}>
          {content}
        </button>
      ) : (
        <span className={styles.item} aria-disabled={disabled ? 'true' : undefined}>
          {content}
        </span>
      )}

      {!last && <span {...slot('stepper', 'connector')} className={styles.connector} aria-hidden="true" />}
    </li>
  )
}

export default StepperItem
