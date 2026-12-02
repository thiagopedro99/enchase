import { Tag } from 'enchase'

import { useExemplosTexts } from '../../useExemplosTexts.ts'
import Preview from '../Preview/index.tsx'
import Source from '../Source/index.tsx'
import styles from './styles.module.css'

import type { ExampleProps } from './types.ts'

const Example = ({ example }: ExampleProps) => {
  const { example: texts } = useExemplosTexts()
  const { title, summary, address, components, Screen, files } = example

  return (
    <div className={styles.example}>
      <div className={styles.intro}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.summary}>{summary}</p>
        <ul className={styles.components} aria-label={texts.components}>
          {components.map((component) => (
            <li key={component}>
              <Tag size="sm">{component}</Tag>
            </li>
          ))}
        </ul>
      </div>

      <Preview address={address} label={texts.screen(title)}>
        <Screen />
      </Preview>

      <Source title={title} files={files} />
    </div>
  )
}

export default Example
