import type { HTMLAttributes, ReactNode, Ref } from 'react'
import type { CodeBlockLabels } from './locales.ts'

export type CodeBlockCopyStatus = 'idle' | 'copied' | 'failed'

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  code: string
  children?: ReactNode | undefined
  label?: ReactNode | undefined
  language?: string | undefined
  copy?: boolean | undefined
  showLineNumbers?: boolean | undefined
  wrap?: boolean | undefined
  labels?: Partial<CodeBlockLabels> | undefined
  ref?: Ref<HTMLElement> | undefined
}

export interface UseCodeBlockCopyReturn {
  status: CodeBlockCopyStatus
  copy: () => void
}
