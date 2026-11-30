import { CopyButton } from '../CopyButton/index.tsx'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { CodeBlockHeaderProps } from './types.ts'

const filled = (node: unknown) => node !== undefined && node !== null && node !== false && node !== ''

export const CodeBlockHeader = ({ label, labelId, language, copy, status, copyLabel, onCopy }: CodeBlockHeaderProps) => (
  <figcaption {...slot('code-block', 'header')} className={styles.header} data-copy={copy ? '' : undefined}>
    {filled(label) && (
      <span id={labelId} {...slot('code-block', 'label')} className={styles.label}>
        {label}
      </span>
    )}

    {filled(language) && (
      <span {...slot('code-block', 'language')} className={styles.language}>
        {language}
      </span>
    )}

    {copy && <CopyButton status={status} label={copyLabel} onCopy={onCopy} />}
  </figcaption>
)

export default CodeBlockHeader
