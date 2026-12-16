import type { FileUploadItemState } from '../../types.ts'
import type { FileUploadLabels } from '../../locales.ts'

export interface FileUploadItemProps {
  file: File
  state: FileUploadItemState | undefined
  labels: FileUploadLabels
  locale: string
  disabled: boolean | undefined
  onRemove: (file: File) => void
  onRetry?: ((file: File) => void) | undefined
  onFocusLost?: (() => void) | undefined
}
