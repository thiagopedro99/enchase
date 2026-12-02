import { useId, useMemo, useRef } from 'react'

import { defaultCopy, defaultShowLineNumbers, defaultWrap } from './defaultData.ts'
import { CodeBlockHeader } from './subcomponentes/CodeBlockHeader/index.tsx'
import { CodeLines } from './subcomponentes/CodeLines/index.tsx'
import { VisuallyHidden } from '../VisuallyHidden/index.tsx'
import { codeBlockLabelsFor } from './locales.ts'
import { useCodeBlockCopy } from './useCodeBlockCopy.ts'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'
import { useOverflow } from '@hooks/useOverflow.ts'
import { splitLines } from './lines.ts'
import styles from './styles.module.css'

import type { CSSProperties } from 'react'
import type { CodeBlockProps } from './types.ts'

const filled = (node: unknown) => node !== undefined && node !== null && node !== false && node !== ''

export const CodeBlock = ({ code, children, label, language, copy = defaultCopy, showLineNumbers = defaultShowLineNumbers, wrap = defaultWrap, labels: labelOverrides, ...props }: CodeBlockProps) => {
  const { experimental } = useUIConfig()
  const labels = useMemo(() => codeBlockLabelsFor(experimental?.codeBlock, labelOverrides), [experimental?.codeBlock, labelOverrides])
  const labelId = useId()
  const preRef = useRef<HTMLPreElement>(null)
  const scrollable = useOverflow(preRef)
  const copier = useCodeBlockCopy(code)
  const hasLabel = filled(label)
  const hasHeader = hasLabel || filled(language) || copy
  const lines = showLineNumbers ? splitLines(children ?? code) : undefined
  const messages = { idle: '', copied: labels.copied, failed: labels.failed }

  const own = {
    ...slot('code-block'),
    className: styles.codeBlock,
    'data-wrap': wrap ? '' : undefined,
    'aria-labelledby': hasLabel ? labelId : undefined
  }

  return (
    <figure {...mergeProps(own, props)}>
      {hasHeader && <CodeBlockHeader label={label} labelId={labelId} language={language} copy={copy} status={copier.status} copyLabel={labels.copy} onCopy={copier.copy} />}

      <pre
        ref={preRef}
        {...slot('code-block', 'pre')}
        className={styles.pre}
        dir="ltr"
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? 'group' : undefined}
        aria-label={scrollable && !hasLabel ? labels.code : undefined}
        aria-labelledby={scrollable && hasLabel ? labelId : undefined}
      >
        <code {...slot('code-block', 'code')} className={styles.code} style={lines ? ({ '--code-block-digits': String(lines.length).length } as CSSProperties) : undefined}>
          {lines ? <CodeLines lines={lines} /> : (children ?? code)}
        </code>
      </pre>

      {copy && (
        <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
          {messages[copier.status]}
        </VisuallyHidden>
      )}
    </figure>
  )
}

export default CodeBlock
