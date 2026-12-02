import { Card, Progress, Tag } from 'enchase'

import { useLandingTexts } from '../../../../useTexts.ts'
import { usage } from './defaultData.ts'
import styles from './styles.module.css'

const Usage = () => {
  const texts = useLandingTexts().stage.app.usage

  return (
    <Card
      variant="outlined"
      header={texts.title}
      headerExtra={
        <span className={styles.tags}>
          {texts.tags.map((tag) => (
            <Tag key={tag} size="sm">
              {tag}
            </Tag>
          ))}
        </span>
      }
    >
      <ul className={styles.usage}>
        {usage.map(({ id, progress }) => (
          <li key={id} className={styles.row}>
            <span className={styles.label}>{texts.rows[id].label}</span>
            <span className={styles.value}>{texts.rows[id].value}</span>
            <Progress value={progress} size="sm" aria-label={texts.rows[id].label} className={styles.bar} />
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default Usage
