import { useId, useMemo } from 'react'

import { defaultFullWidth, defaultHideList, defaultMultiple, defaultValue } from './defaultData.ts'
import { FileUploadList } from './subcomponentes/FileUploadList/index.tsx'
import { VisuallyHidden } from '../VisuallyHidden/index.tsx'
import { mergeProps, slot } from '@utils/mergeProps.ts'
import { FileUploadIcon } from './icons.tsx'
import { useFileUpload } from './useFileUpload.ts'
import { mergeRefs } from '@utils/mergeRefs.ts'
import styles from './styles.module.css'

import type { FileUploadProps } from './types.ts'

export const FileUpload = ({
  value,
  defaultValue: initialValue = defaultValue,
  onValueChange,
  accept,
  multiple = defaultMultiple,
  maxSize,
  maxFiles,
  onReject,
  label,
  helperText,
  error,
  required,
  disabled,
  name,
  form,
  id,
  fullWidth = defaultFullWidth,
  hideList = defaultHideList,
  itemState,
  onRetry,
  labels: labelOverrides,
  wrapperClassName,
  wrapperStyle,
  ref
}: FileUploadProps) => {
  const generatedId = useId()
  const upload = useFileUpload({ value, defaultValue: initialValue, onValueChange, accept, multiple, maxSize, maxFiles, onReject, disabled, form, hideList, itemState, labels: labelOverrides })
  const inputId = id ?? generatedId
  const promptId = `${inputId}-prompt`
  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`
  const rejectionsId = `${inputId}-rejections`
  const hasLabel = !!label
  const hasError = !!error
  const hasRejections = upload.refusals.length > 0
  const describedBy = [error ? errorId : helperText ? helperId : undefined, hasRejections ? rejectionsId : undefined].filter(Boolean).join(' ') || undefined
  const inputRef = useMemo(() => mergeRefs(upload.inputRef, ref), [upload.inputRef, ref])

  const wrapper = mergeProps(
    {
      ...slot('file-upload'),
      className: styles.wrapper,
      'aria-disabled': disabled ? true : undefined,
      'data-full-width': fullWidth ? '' : undefined,
      'data-invalid': hasError ? '' : undefined,
      'data-disabled': disabled ? '' : undefined
    },
    { className: wrapperClassName, style: wrapperStyle }
  )

  return (
    <div {...wrapper} ref={upload.rootRef}>
      {hasLabel && (
        <label htmlFor={inputId} className={styles.label} data-has-error={hasError ? '' : undefined} {...slot('file-upload', 'label')}>
          {label}
          {required && <span aria-hidden="true" className={styles.required} {...slot('file-upload', 'required')} />}
        </label>
      )}

      <div className={styles.dropzone} data-dragging={upload.dragging ? '' : undefined} {...upload.dropProps} {...slot('file-upload', 'dropzone')}>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className={styles.input}
          name={name}
          form={form}
          accept={accept}
          multiple={multiple}
          required={required}
          disabled={disabled}
          aria-labelledby={hasLabel ? undefined : promptId}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          onChange={upload.choose}
          {...slot('file-upload', 'input')}
        />

        <span aria-hidden="true" className={styles.icon} {...slot('file-upload', 'icon')}>
          <FileUploadIcon size={24} />
        </span>

        <span id={promptId} className={styles.prompt} {...slot('file-upload', 'prompt')}>
          {upload.labels.prompt}
        </span>
      </div>

      {hasRejections && (
        <ul id={rejectionsId} className={styles.rejections} role="list" {...slot('file-upload', 'rejections')}>
          {upload.refusals.map((refusal, index) => (
            <li key={index} className={styles.rejection}>
              {refusal}
            </li>
          ))}
        </ul>
      )}

      {!hideList && upload.files.length > 0 && (
        <FileUploadList files={upload.files} states={upload.states} labels={upload.labels} locale={upload.locale} disabled={disabled} onRemove={upload.remove} onRetry={onRetry} onFocusLost={upload.markFocusLost} />
      )}

      <VisuallyHidden role="status" aria-live="polite" aria-atomic="true">
        {upload.announcement}
      </VisuallyHidden>

      {error && (
        <span id={errorId} role="alert" className={styles.error} {...slot('file-upload', 'error')}>
          {error}
        </span>
      )}

      {helperText && !error && (
        <span id={helperId} className={styles.helper} {...slot('file-upload', 'helper')}>
          {helperText}
        </span>
      )}
    </div>
  )
}

export default FileUpload
