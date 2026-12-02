import { Avatar, Breadcrumbs, Button } from 'enchase'
import { PlusIcon } from 'enchase/icons'

import { accountName, navigation, product, team, trail } from './defaultData.tsx'
import Composer from './subcomponentes/Composer/index.tsx'
import Metrics from './subcomponentes/Metrics/index.tsx'
import Deploys from './subcomponentes/Deploys/index.tsx'
import Usage from './subcomponentes/Usage/index.tsx'
import { useLandingTexts } from '../../useTexts.ts'
import { GemIcon } from '../../icons.tsx'
import styles from './styles.module.css'

const StageApp = () => {
  const { app } = useLandingTexts().stage
  const names = { ...app.navigation, atlas: product }

  return (
    <div className={styles.app}>
      <div className={styles.rail}>
        <span className={styles.product}>
          <span className={styles.mark}>
            <GemIcon size={16} />
          </span>
          {product}
        </span>

        <ul className={styles.navigation}>
          {navigation.map(({ id, icon, current }) => (
            <li key={id} className={styles.item} data-current={current ? '' : undefined}>
              {icon}
              {app.navigation[id]}
            </li>
          ))}
        </ul>

        <span className={styles.account}>
          <Avatar name={accountName} size="sm" />
          <span className={styles.person}>
            <span className={styles.name}>{accountName}</span>
            <span className={styles.role}>{app.role}</span>
          </span>
        </span>
      </div>

      <div className={styles.main}>
        <div className={styles.bar}>
          <Breadcrumbs items={trail.map((item) => ({ ...item, label: names[item.value] }))} />
          <span className={styles.actions}>
            <span className={styles.team}>
              {team.map((member) => (
                <Avatar key={member} name={member} size="sm" />
              ))}
            </span>
            <Button size="sm">
              <PlusIcon size={16} />
              {app.newDeploy}
            </Button>
          </span>
        </div>

        <Metrics />

        <div className={styles.columns}>
          <div className={styles.stack}>
            <Deploys />
            <Usage />
          </div>
          <Composer />
        </div>
      </div>
    </div>
  )
}

export default StageApp
