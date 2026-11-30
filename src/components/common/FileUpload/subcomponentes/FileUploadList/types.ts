import type { FileUploadLabels } from '../../locales.ts'

export interface FileUploadListProps {
  files: File[]
  labels: FileUploadLabels
  locale: string
  disabled: boolean | undefined
  onRemove: (file: File) => void
}
