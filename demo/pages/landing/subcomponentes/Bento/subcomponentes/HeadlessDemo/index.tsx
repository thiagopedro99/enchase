import CodeBlock from '../../../../../../components/CodeBlock/index.tsx'
import { useLandingTexts } from '../../../../useTexts.ts'
import { ejectCode, hookCodeOf } from './defaultData.ts'
import styles from './styles.module.css'

const HeadlessDemo = () => {
  const { headless } = useLandingTexts().bento

  return (
    <div className={styles.demo}>
      <CodeBlock label={headless.markup} language="tsx" code={hookCodeOf(headless.tab.id, headless.tab.label)} />
      <CodeBlock label={headless.take} language="bash" code={ejectCode} />
    </div>
  )
}

export default HeadlessDemo
