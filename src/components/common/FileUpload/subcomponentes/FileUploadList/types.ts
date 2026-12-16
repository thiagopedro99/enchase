import type { FileUploadItemState } from '../../types.ts'
import type { FileUploadLabels } from '../../locales.ts'

export interface FileUploadListProps {
  files: File[]
  states?: (FileUploadItemState | undefined)[] | undefined
  labels: FileUploadLabels
  locale: string
  disabled: boolean | undefined
  onRemove: (file: File) => void
  onRetry?: ((file: File) => void) | undefined
  onFocusLost?: (() => void) | undefined
}
