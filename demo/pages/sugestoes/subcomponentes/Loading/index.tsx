import { Skeleton, VisuallyHidden } from 'enchase'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import styles from './styles.module.css'

const placeholders = [0, 1, 2, 3]

const Loading = () => {
  const { loading } = useSugestoesTexts()

  return (
    <div className={styles.loading} role="status">
      <VisuallyHidden>{loading}</VisuallyHidden>
      {placeholders.map((index) => (
        <Skeleton key={index} variant="rectangular" height="9.5rem" />
      ))}
    </div>
  )
}

export default Loading
