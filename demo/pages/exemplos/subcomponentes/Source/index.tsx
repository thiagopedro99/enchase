import { SegmentedControl } from 'enchase'
import { useId, useState } from 'react'

import CodeBlock from '../../../../components/CodeBlock/index.tsx'
import styles from './styles.module.css'

import type { SourceProps } from './types.ts'

const Source = ({ title, files }: SourceProps) => {
  const [name, setName] = useState(files[0]?.name)
  const headingId = useId()
  const file = files.find((entry) => entry.name === name) ?? files[0]

  if (!file) return null

  return (
    <section className={styles.source} aria-labelledby={headingId}>
      <div className={styles.bar}>
        <div className={styles.intro}>
          <h3 id={headingId} className={styles.title}>
            O código desta tela
          </h3>
          <p className={styles.text}>É o mesmo arquivo que está rodando acima. Copie os {files.length} arquivos para uma pasta e importe o componente.</p>
        </div>

        <SegmentedControl ariaLabel={`Arquivos de ${title}`} size="sm" items={files.map((entry) => ({ value: entry.name, label: entry.name }))} value={file.name} onValueChange={setName} />
      </div>

      <div className={styles.code}>
        <CodeBlock code={file.code} label={file.name} language={file.language} copy />
      </div>
    </section>
  )
}

export default Source
