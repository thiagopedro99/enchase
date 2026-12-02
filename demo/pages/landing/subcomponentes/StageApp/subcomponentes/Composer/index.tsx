import { Alert, Button, Card, Input, Select, Slider, Switch } from 'enchase'

import { useLandingTexts } from '../../../../useTexts.ts'
import { defaultInstances, defaultRegion, regionIds } from './defaultData.ts'
import styles from './styles.module.css'

const Composer = () => {
  const { composer } = useLandingTexts().stage.app
  const regions = regionIds.map((value) => ({ value, label: composer.regions[value] }))

  return (
    <div className={styles.composer}>
      <Card variant="elevated" header={composer.title}>
        <div className={styles.form}>
          <Input label={composer.name} defaultValue={composer.nameValue} fullWidth />
          <Select label={composer.region} options={regions} defaultValue={defaultRegion} fullWidth />
          <Slider label={composer.instances} min={1} max={8} defaultValue={defaultInstances} showValue />
          <Switch label={composer.automatic} defaultChecked />
          <span className={styles.actions}>
            <Button variant="ghost" size="sm">
              {composer.cancel}
            </Button>
            <Button size="sm">{composer.create}</Button>
          </span>
        </div>
      </Card>

      <Alert variant="success" title={composer.liveTitle}>
        {composer.live}
      </Alert>
    </div>
  )
}

export default Composer
