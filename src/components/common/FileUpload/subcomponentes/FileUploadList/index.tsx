import { useRef } from 'react'

import { CloseIcon } from '../../../Icon/icons/CloseIcon.tsx'
import { formatSize } from '../../formatSize.ts'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { FileUploadListProps } from './types.ts'

export const FileUploadList = ({ files, labels, locale, disabled, onRemove }: FileUploadListProps) => {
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
      {files.map((file) => (
        <li key={keyOf(file)} className={styles.item} {...slot('file-upload', 'item')}>
          <span className={styles.name} {...slot('file-upload', 'item-name')}>
            {file.name}
          </span>

          <span className={styles.size} {...slot('file-upload', 'item-size')}>
            {formatSize(file.size, locale)}
          </span>

          <button type="button" className={styles.remove} aria-label={labels.remove(file.name)} disabled={disabled} onClick={() => onRemove(file)} {...slot('file-upload', 'item-remove')}>
            <CloseIcon size={16} />
          </button>
        </li>
      ))}
    </ul>
  )
}

export default FileUploadList
