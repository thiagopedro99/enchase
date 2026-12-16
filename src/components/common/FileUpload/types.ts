import type { FileUploadLabels } from './locales.ts'
import type { CSSProperties, Ref } from 'react'

export type FileUploadRejectReason = 'type' | 'size' | 'count'

export type FileUploadRejection = { file: File; reason: FileUploadRejectReason }

export type FileUploadItemStatus = 'queued' | 'uploading' | 'done' | 'error'

export type FileUploadItemState = { status: FileUploadItemStatus; progress?: number | undefined; message?: string | undefined }

export interface FileUploadProps {
  value?: File[] | undefined
  defaultValue?: File[] | undefined
  onValueChange?: ((files: File[]) => void) | undefined
  accept?: string | undefined
  multiple?: boolean | undefined
  maxSize?: number | undefined
  maxFiles?: number | undefined
  onReject?: ((rejections: FileUploadRejection[]) => void) | undefined
  label?: string | undefined
  helperText?: string | undefined
  error?: string | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
  name?: string | undefined
  form?: string | undefined
  id?: string | undefined
  fullWidth?: boolean | undefined
  hideList?: boolean | undefined
  itemState?: ((file: File) => FileUploadItemState | undefined) | undefined
  onRetry?: ((file: File) => void) | undefined
  labels?: Partial<FileUploadLabels> | undefined
  wrapperClassName?: string | undefined
  wrapperStyle?: CSSProperties | undefined
  ref?: Ref<HTMLInputElement> | undefined
}
