import { Card } from 'enchase'

import CodeBlock from '../../../../components/CodeBlock/index.tsx'
import styles from './styles.module.css'

import type { LessonProps } from '../../types.ts'

const Lesson = ({ id, title, demoLabel, demo, files, children }: LessonProps) => (
  <section className={styles.lesson} aria-labelledby={id}>
    <div className={styles.text}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {children}
    </div>

    <div className={styles.work}>
      <Card className={styles.demo} role="group" aria-label={demoLabel}>
        {demo}
      </Card>

      <div className={styles.files}>
        {files.map(({ name, language, code }) => (
          <CodeBlock key={name} label={name} language={language} code={code} copy />
        ))}
      </div>
    </div>
  </section>
)

export default Lesson
