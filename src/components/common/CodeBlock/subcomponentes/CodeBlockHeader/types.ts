import type { CodeBlockCopyStatus } from '../../types.ts'
import type { ReactNode } from 'react'

export interface CodeBlockHeaderProps {
  label?: ReactNode | undefined
  labelId: string
  language?: string | undefined
  copy: boolean
  status: CodeBlockCopyStatus
  copyLabel: string
  onCopy: () => void
}
