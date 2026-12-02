import { ButtonLink, Card } from 'enchase'

import { useNovidadesTexts } from '../../useNovidadesTexts.ts'
import { changelogUrl } from '../../../../defaultData.ts'
import { oldestVersion } from '../../defaultData.ts'
import styles from './styles.module.css'

const Older = () => {
  const { older } = useNovidadesTexts()

  return (
    <Card variant="outlined" className={styles.older}>
      <div>
        <h2 className={styles.title}>{older.title(oldestVersion)}</h2>
        <p className={styles.text}>{older.text}</p>
      </div>
      <ButtonLink href={changelogUrl} target="_blank" variant="outline">
        {older.open}
      </ButtonLink>
    </Card>
  )
}

export default Older
