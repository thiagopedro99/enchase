import { useLayoutEffect, useRef } from 'react'

import { CloseIcon } from '../../../Icon/icons/CloseIcon.tsx'
import { CheckIcon } from '../../../Icon/icons/CheckIcon.tsx'
import { Progress } from '../../../Progress/index.tsx'
import { formatSize } from '../../formatSize.ts'
import { slot } from '@utils/mergeProps.ts'
import styles from './styles.module.css'

import type { FileUploadItemProps } from './types.ts'

export const FileUploadItem = ({ file, state, labels, locale, disabled, onRemove, onRetry, onFocusLost }: FileUploadItemProps) => {
  const itemRef = useRef<HTMLLIElement>(null)
  const removeRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(
    () => () => {
      if (itemRef.current?.contains(document.activeElement)) onFocusLost?.()
    },
    [onFocusLost]
  )

  const retry = () => {
    onRetry?.(file)
    removeRef.current?.focus()
  }

  return (
    <li ref={itemRef} className={styles.item} data-state={state?.status} {...slot('file-upload', 'item')}>
      <span className={styles.name} {...slot('file-upload', 'item-name')}>
        {file.name}
      </span>

      <span className={styles.size} {...slot('file-upload', 'item-size')}>
        {formatSize(file.size, locale)}
      </span>

      <button ref={removeRef} type="button" className={styles.remove} aria-label={labels.remove(file.name)} disabled={disabled} onClick={() => onRemove(file)} {...slot('file-upload', 'item-remove')}>
        <CloseIcon size={16} />
      </button>

      {state && (
        <div className={styles.state} {...slot('file-upload', 'item-state')}>
          {state.status === 'queued' && labels.queued}

          {state.status === 'uploading' && <Progress size="sm" value={state.progress} aria-label={labels.uploading(file.name)} />}

          {state.status === 'done' && (
            <>
              <CheckIcon size={16} className={styles.check} />
              {labels.done}
            </>
          )}

          {state.status === 'error' && (
            <>
              <span className={styles.message} {...slot('file-upload', 'item-message')}>
                {state.message || labels.failedShort}
              </span>

              {onRetry && (
                <button type="button" className={styles.retry} aria-label={labels.retry(file.name)} disabled={disabled} onClick={retry} {...slot('file-upload', 'item-retry')}>
                  {labels.retryShort}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </li>
  )
}

export default FileUploadItem
