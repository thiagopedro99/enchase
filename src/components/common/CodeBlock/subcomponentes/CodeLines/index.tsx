import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { CodeLinesProps } from './types.ts'

export const CodeLines = ({ lines }: CodeLinesProps) =>
  lines.map((line, index) => (
    <span key={index} className={styles.line}>
      <span {...slot('code-block', 'line-number')} className={styles.lineNumber} aria-hidden="true">
        {index + 1}
      </span>
      {line}
    </span>
  ))

export default CodeLines
