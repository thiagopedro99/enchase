import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'

import { sameFile, sameFiles, screenFiles } from './rules.ts'
import { useControllableState } from '@hooks/useControllableState.ts'
import { fileUploadLabelsFor } from './locales.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'
import { formatSize } from './formatSize.ts'

import type { ChangeEvent, DragEvent } from 'react'
import type { FileUploadRejection } from './types.ts'
import type { FileUploadLabels } from './locales.ts'

export type FileUploadOptions = {
  value: File[] | undefined
  defaultValue: File[]
  onValueChange: ((files: File[]) => void) | undefined
  accept: string | undefined
  multiple: boolean
  maxSize: number | undefined
  maxFiles: number | undefined
  onReject: ((rejections: FileUploadRejection[]) => void) | undefined
  disabled: boolean | undefined
  form: string | undefined
  labels: Partial<FileUploadLabels> | undefined
}

type FocusPlan = { expected: File[]; index: number }

const carriesFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes('Files')

export const useFileUpload = ({ value, defaultValue, onValueChange, accept, multiple, maxSize, maxFiles, onReject, disabled, form, labels: labelOverrides }: FileUploadOptions) => {
  const { locale, experimental } = useUIConfig()
  const labels = fileUploadLabelsFor(experimental?.fileUpload, labelOverrides)
  const [files, setFiles] = useControllableState<File[]>(value, defaultValue, onValueChange)
  const [announcement, setAnnouncement] = useState('')
  const [hovering, setHovering] = useState(false)
  const [, refresh] = useReducer((count: number) => count + 1, 0)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const depth = useRef(0)
  const focusPlan = useRef<FocusPlan | null>(null)
  const restoreRef = useRef<() => void>(() => undefined)

  const syncInput = (list: File[]) => {
    const input = inputRef.current

    if (!input) return

    const current = Array.from(input.files ?? [])

    if (current.length === list.length && current.every((file, index) => sameFile(file, list[index] as File))) return

    if (typeof DataTransfer === 'undefined') {
      if (list.length === 0) input.value = ''

      return
    }

    const transfer = new DataTransfer()

    for (const file of list) transfer.items.add(file)

    input.files = transfer.files
  }

  const describe = (added: File[], rejections: FileUploadRejection[]) => {
    const refused = rejections.map(({ file, reason }) => {
      if (reason === 'type') return labels.rejectedType(file.name)
      if (reason === 'size') return labels.rejectedSize(file.name, formatSize(maxSize ?? 0, locale))

      return labels.rejectedCount(file.name, multiple ? (maxFiles ?? 0) : 1)
    })

    return [added.length > 0 ? labels.added(added.map((file) => file.name)) : '', ...refused].filter(Boolean).join(' ')
  }

  const receive = (incoming: File[]) => {
    refresh()

    if (disabled || incoming.length === 0) return

    const { next, added, rejections } = screenFiles(incoming, files, { accept, multiple, maxSize, maxFiles })

    if (added.length > 0) setFiles(next)

    setAnnouncement(describe(added, rejections))

    if (rejections.length > 0) onReject?.(rejections)
  }

  const remove = (file: File) => {
    const index = files.indexOf(file)

    if (disabled || index < 0) return

    const next = files.filter((kept) => kept !== file)

    focusPlan.current = { expected: next, index }
    setFiles(next)
    setAnnouncement(labels.removed(file.name))
    refresh()
  }

  restoreRef.current = () => {
    setFiles(defaultValue)
    setAnnouncement('')
    refresh()
  }

  useEffect(() => {
    const owner = form ? document.getElementById(form) : rootRef.current?.closest('form')

    if (!(owner instanceof HTMLFormElement)) return undefined

    const restore = (event: Event) => {
      setTimeout(() => {
        if (!event.defaultPrevented) restoreRef.current()
      }, 0)
    }

    owner.addEventListener('reset', restore)

    return () => owner.removeEventListener('reset', restore)
  }, [form])

  useEffect(() => {
    syncInput(files)
  })

  useLayoutEffect(() => {
    const plan = focusPlan.current

    if (!plan || !sameFiles(plan.expected, files)) return

    focusPlan.current = null

    const buttons = rootRef.current?.querySelectorAll<HTMLElement>('[data-slot="file-upload-item-remove"]')
    const target = buttons?.[Math.min(plan.index, buttons.length - 1)] ?? inputRef.current

    target?.focus()
  }, [files])

  const dropProps = {
    onDragEnter: (event: DragEvent) => {
      if (disabled || !carriesFiles(event)) return

      depth.current += 1
      setHovering(true)
    },
    onDragOver: (event: DragEvent) => {
      event.preventDefault()

      if (event.dataTransfer) event.dataTransfer.dropEffect = disabled || !carriesFiles(event) ? 'none' : 'copy'
    },
    onDragLeave: () => {
      if (depth.current === 0) return

      depth.current -= 1

      if (depth.current === 0) setHovering(false)
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      depth.current = 0
      setHovering(false)
      receive(Array.from(event.dataTransfer?.files ?? []))
    }
  }

  return {
    files,
    labels,
    locale,
    announcement,
    dragging: hovering && !disabled,
    inputRef,
    rootRef,
    dropProps,
    remove,
    choose: (event: ChangeEvent<HTMLInputElement>) => receive(Array.from(event.target.files ?? []))
  }
}
