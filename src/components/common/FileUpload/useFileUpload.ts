import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'

import { sameFile, sameFiles, screenFiles } from './rules.ts'
import { useControllableState } from '@hooks/useControllableState.ts'
import { fileUploadLabelsFor } from './locales.ts'
import { useUIConfig } from '@hooks/useUIConfig.ts'
import { formatSize } from './formatSize.ts'

import type { ChangeEvent, DragEvent } from 'react'
import type { FileUploadItemState, FileUploadItemStatus, FileUploadRejection } from './types.ts'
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
  hideList: boolean
  itemState: ((file: File) => FileUploadItemState | undefined) | undefined
  labels: Partial<FileUploadLabels> | undefined
}

type FocusPlan = { expected: File[]; index: number }

const carriesFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes('Files')

const renewed = (current: string, text: string) => (text !== '' && text === current ? `${text}\u00a0` : text)

export const useFileUpload = ({ value, defaultValue, onValueChange, accept, multiple, maxSize, maxFiles, onReject, disabled, form, hideList, itemState, labels: labelOverrides }: FileUploadOptions) => {
  const { locale, experimental } = useUIConfig()
  const labels = fileUploadLabelsFor(experimental?.fileUpload, labelOverrides)
  const [files, setFiles] = useControllableState<File[]>(value, defaultValue, onValueChange)
  const [announcement, setAnnouncement] = useState('')
  const [refusals, setRefusals] = useState<string[]>([])
  const [hovering, setHovering] = useState(false)
  const [, refresh] = useReducer((count: number) => count + 1, 0)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const depth = useRef(0)
  const focusPlan = useRef<FocusPlan | null>(null)
  const restoreRef = useRef<() => void>(() => undefined)
  const statuses = useRef(new WeakMap<File, FileUploadItemStatus>())
  const fresh = useRef(false)
  const focusLost = useRef(false)
  const states = files.map((file) => (hideList ? undefined : itemState?.(file)))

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

  const say = (text: string) => {
    fresh.current = true
    setAnnouncement((current) => renewed(current, text))
  }

  const refuse = (rejections: FileUploadRejection[]) =>
    rejections.map(({ file, reason }) => {
      if (reason === 'type') return labels.rejectedType(file.name)
      if (reason === 'size') return labels.rejectedSize(file.name, formatSize(maxSize ?? 0, locale))

      return labels.rejectedCount(file.name, multiple ? (maxFiles ?? 0) : 1)
    })

  const receive = (incoming: File[]) => {
    refresh()

    if (disabled || incoming.length === 0) return

    const { next, added, rejections } = screenFiles(incoming, files, { accept, multiple, maxSize, maxFiles })
    const refused = refuse(rejections)

    if (added.length > 0) setFiles(next)

    setRefusals(refused)
    say([added.length > 0 ? labels.added(added.map((file) => file.name)) : '', ...refused].filter(Boolean).join(' '))

    if (rejections.length > 0) onReject?.(rejections)
  }

  const remove = (file: File) => {
    const index = files.indexOf(file)

    if (disabled || index < 0) return

    const next = files.filter((kept) => kept !== file)

    focusPlan.current = { expected: next, index }
    setFiles(next)
    say(labels.removed(file.name))
    refresh()
  }

  restoreRef.current = () => {
    setFiles(defaultValue)
    setRefusals([])
    say('')
    refresh()
  }

  const markFocusLost = useCallback(() => {
    focusLost.current = true
  }, [])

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

  useLayoutEffect(() => {
    if (!focusLost.current) return

    focusLost.current = false

    if (!rootRef.current?.contains(document.activeElement)) inputRef.current?.focus()
  })

  useEffect(() => {
    const finished: File[] = []
    const failed: { file: File; message: string | undefined }[] = []

    files.forEach((file, index) => {
      const state = states[index]

      if (statuses.current.get(file) === state?.status) return

      if (state) statuses.current.set(file, state.status)
      else statuses.current.delete(file)

      if (state?.status === 'done') finished.push(file)
      if (state?.status === 'error') failed.push({ file, message: state.message })
    })

    const joined = fresh.current

    fresh.current = false

    const spoken = [finished.length > 0 ? labels.uploaded(finished.map((file) => file.name)) : '', ...failed.map(({ file, message }) => labels.failed(file.name, message))].filter(Boolean).join(' ')

    if (spoken) setAnnouncement((current) => renewed(current, joined && current ? `${current} ${spoken}` : spoken))
  }, [files, labels, states])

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
    states,
    refusals,
    labels,
    locale,
    announcement,
    dragging: hovering && !disabled,
    inputRef,
    rootRef,
    dropProps,
    remove,
    markFocusLost,
    choose: (event: ChangeEvent<HTMLInputElement>) => receive(Array.from(event.target.files ?? []))
  }
}
