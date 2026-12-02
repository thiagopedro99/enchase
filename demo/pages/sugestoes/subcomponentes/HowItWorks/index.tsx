import { Container, VisuallyHidden } from 'enchase'

import { CommentIcon, ThumbsUpIcon } from '../../../../components/icons.tsx'
import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { steps } from '../../defaultData.ts'
import styles from './styles.module.css'

import type { StepText } from '../../types.ts'

const HowItWorks = () => {
  const { howItWorks } = useSugestoesTexts()

  return (
    <Container maxWidth="xl">
      <VisuallyHidden>
        <h2>{howItWorks.title}</h2>
      </VisuallyHidden>
      <ol className={styles.steps}>
        {steps.map(({ id, icon }, index) => {
          const { title, text, hidden } = howItWorks.steps[id] as StepText

          return (
            <li key={id} className={styles.step}>
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              <span>
                <span className={styles.title}>
                  {title}
                  {icon === 'vote' && <ThumbsUpIcon size={16} className={styles.icon} />}
                  {icon === 'comment' && <CommentIcon size={16} className={styles.icon} />}
                  {hidden && <VisuallyHidden>{hidden}</VisuallyHidden>}
                </span>
                <span className={styles.text}>{text}</span>
              </span>
            </li>
          )
        })}
      </ol>
    </Container>
  )
}

export default HowItWorks
