import { Alert, Button, ButtonLink } from 'enchase'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { issuesUrl } from '../../../../defaultData.ts'
import styles from './styles.module.css'

import type { FailureProps } from './types.ts'

const Failure = ({ limited, onRetry }: FailureProps) => {
  const { failure } = useSugestoesTexts()

  return (
    <Alert variant="error" title={failure.title} className={styles.failure}>
      <p className={styles.text}>{limited ? failure.limited : failure.failed}</p>
      <div className={styles.actions}>
        <Button variant="outline" size="sm" onClick={onRetry}>
          {failure.retry}
        </Button>
        <ButtonLink href={issuesUrl} target="_blank" variant="ghost" size="sm">
          {failure.issues}
        </ButtonLink>
      </div>
    </Alert>
  )
}

export default Failure
