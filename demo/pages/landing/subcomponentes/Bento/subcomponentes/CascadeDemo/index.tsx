import { Button } from 'enchase'

import CodeBlock from '../../../../../../components/CodeBlock/index.tsx'
import { useLandingTexts } from '../../../../useTexts.ts'
import { buttonStyleOf } from '../../../../defaultData.ts'
import styles from './styles.module.css'

const CascadeDemo = () => {
  const { cascade } = useLandingTexts().bento

  return (
    <div className={styles.demo}>
      <CodeBlock label={cascade.sheet} language="css" code={buttonStyleOf(cascade.className)} />
      <div className={styles.buttons}>
        <Button>{cascade.default}</Button>
        <span className={styles.arrow} aria-hidden="true">
          →
        </span>
        <Button className={styles.salvar}>{cascade.yours}</Button>
      </div>
    </div>
  )
}

export default CascadeDemo
