import { useEffect, useRef, useState } from 'react'

import { copiedDuration } from './defaultData.ts'

import type { CodeBlockCopyStatus, UseCodeBlockCopyReturn } from './types.ts'

export const useCodeBlockCopy = (code: string): UseCodeBlockCopyReturn => {
  const [status, setStatus] = useState<CodeBlockCopyStatus>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
      clearTimeout(timer.current)
    }
  }, [])

  const show = (next: CodeBlockCopyStatus) => {
    if (!mounted.current) return

    clearTimeout(timer.current)
    setStatus(next)
    timer.current = setTimeout(() => setStatus('idle'), copiedDuration)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      show('copied')
    } catch {
      show('failed')
    }
  }

  return { status, copy }
}
