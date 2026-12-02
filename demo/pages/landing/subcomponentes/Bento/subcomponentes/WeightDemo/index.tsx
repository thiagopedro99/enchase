import { Tag } from 'enchase'

import { useLandingTexts } from '../../../../useTexts.ts'
import styles from './styles.module.css'
import { size } from './defaultData.ts'

const WeightDemo = () => {
  const { weight } = useLandingTexts().bento

  return (
    <div className={styles.weight}>
      <p className={styles.figure}>
        <span className={styles.value}>{size.value}</span>
        <span className={styles.unit}>{size.unit}</span>
        <span className={styles.label}>{weight.size}</span>
      </p>
      <ul className={styles.facts}>
        {weight.facts.map((fact) => (
          <li key={fact}>
            <Tag size="sm">{fact}</Tag>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default WeightDemo
