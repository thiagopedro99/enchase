import type { CodeBlockCopyStatus } from '../../types.ts'

export interface CopyButtonProps {
  status: CodeBlockCopyStatus
  label: string
  onCopy: () => void
}
