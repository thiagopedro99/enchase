import { Badge, Card, Progress } from 'enchase'

import { useLandingTexts } from '../../../../useTexts.ts'
import { metrics } from './defaultData.ts'
import styles from './styles.module.css'

const Metrics = () => {
  const texts = useLandingTexts().stage.app.metrics

  return (
    <div className={styles.metrics}>
      {metrics.map(({ id, variant, progress }) => (
        <Card key={id} variant="outlined" className={styles.metric}>
          <span className={styles.label}>{texts[id].label}</span>
          <span className={styles.row}>
            <span className={styles.value}>{texts[id].value}</span>
            <Badge variant={variant} size="sm">
              {texts[id].change}
            </Badge>
          </span>
          <Progress value={progress} size="sm" aria-label={texts[id].label} />
        </Card>
      ))}
    </div>
  )
}

export default Metrics
