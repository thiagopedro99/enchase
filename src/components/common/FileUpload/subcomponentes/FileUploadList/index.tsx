import { useRef } from 'react'

import { FileUploadItem } from '../FileUploadItem/index.tsx'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { FileUploadListProps } from './types.ts'

export const FileUploadList = ({ files, states, labels, locale, disabled, onRemove, onRetry, onFocusLost }: FileUploadListProps) => {
  const keys = useRef(new WeakMap<File, number>())
  const issued = useRef(0)

  const keyOf = (file: File) => {
    const known = keys.current.get(file)

    if (known !== undefined) return known

    issued.current += 1
    keys.current.set(file, issued.current)

    return issued.current
  }

  return (
    <ul className={styles.list} role="list" {...slot('file-upload', 'list')}>
      {files.map((file, index) => (
        <FileUploadItem key={keyOf(file)} file={file} state={states?.[index]} labels={labels} locale={locale} disabled={disabled} onRemove={onRemove} onRetry={onRetry} onFocusLost={onFocusLost} />
      ))}
    </ul>
  )
}

export default FileUploadList
