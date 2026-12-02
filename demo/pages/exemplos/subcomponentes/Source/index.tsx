import { SegmentedControl } from 'enchase'
import { useId, useState } from 'react'

import CodeBlock from '../../../../components/CodeBlock/index.tsx'
import { useExemplosTexts } from '../../useExemplosTexts.ts'
import styles from './styles.module.css'

import type { SourceProps } from './types.ts'

const Source = ({ title, files }: SourceProps) => {
  const { source } = useExemplosTexts()
  const [name, setName] = useState(files[0]?.name)
  const headingId = useId()
  const file = files.find((entry) => entry.name === name) ?? files[0]

  if (!file) return null

  return (
    <section className={styles.source} aria-labelledby={headingId}>
      <div className={styles.bar}>
        <div className={styles.intro}>
          <h3 id={headingId} className={styles.title}>
            {source.title}
          </h3>
          <p className={styles.text}>{source.text(files.length)}</p>
        </div>

        <SegmentedControl ariaLabel={source.files(title)} size="sm" items={files.map((entry) => ({ value: entry.name, label: entry.name }))} value={file.name} onValueChange={setName} />
      </div>

      <div className={styles.code}>
        <CodeBlock code={file.code} label={file.name} language={file.language} copy />
      </div>
    </section>
  )
}

export default Source
