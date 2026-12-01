import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cellOf, close, growsRightOf, isRtl, leadingOf, open, outcome, rootOf, settle, write } from '../../columnBox.ts'
import { clickGuard, mouseSlop, touchSlop } from '../../defaultData.ts'
import { widthAfterKey } from '../../columnWidths.ts'
import { useColumnFloor } from './useColumnFloor.ts'

import type { KeyboardEvent, PointerEvent } from 'react'
import type { Session } from '../../columnBox.ts'
import type { HandleMode, Press, UseResizeHandleOptions, UseResizeHandleReturn } from './types.ts'

const resizingKeys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']

export const useResizeHandle = ({ width, bounds, freeze, onCommit, onReset }: UseResizeHandleOptions): UseResizeHandleReturn => {
  const ref = useRef<HTMLDivElement>(null)
  const press = useRef<Press | null>(null)
  const live = useRef({ bounds, freeze, onCommit, onReset })
  const [mode, setMode] = useState<HandleMode>('idle')
  const [pointerFocus, setPointerFocus] = useState(false)
  const [measured, setMeasured] = useState(0)
  const [labelId, setLabelId] = useState<string | undefined>(undefined)
  const now = measured > 0 ? measured : (width ?? bounds.min)

  live.current = { bounds, freeze, onCommit, onReset }

  const finish = useCallback((session: Session, requested: number) => {
    const { final, row } = outcome(session, requested, live.current.bounds)

    live.current.onCommit(final, row)
  }, [])

  const cancel = useCallback(() => {
    const active = press.current

    press.current = null

    if (active?.session) close(active.session)

    setMode('idle')
  }, [])

  useLayoutEffect(() => {
    const cell = ref.current && cellOf(ref.current)

    if (!cell) return undefined

    const read = () => {
      if (press.current === null) setMeasured(Math.round(cell.getBoundingClientRect().width))
    }

    const name = () => setLabelId(cell.getAttribute('aria-labelledby') ?? undefined)
    const resizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(read)
    const renames = new MutationObserver(name)

    read()
    name()
    resizes?.observe(cell)
    renames.observe(cell, { attributes: true, attributeFilter: ['aria-labelledby'] })

    return () => {
      resizes?.disconnect()
      renames.disconnect()
    }
  }, [mode, width])

  useColumnFloor(ref, width)

  useLayoutEffect(() => {
    const cell = ref.current && cellOf(ref.current)

    if (!cell || !freeze) return

    for (const item of leadingOf(cell)) {
      item.style.removeProperty('inline-size')
      item.style.removeProperty('min-inline-size')
    }
  }, [freeze])

  useLayoutEffect(() => {
    const root = ref.current && rootOf(ref.current)

    if (!root || (mode !== 'drag' && mode !== 'pick')) return undefined

    root.setAttribute('data-resizing', mode)

    return () => root.removeAttribute('data-resizing')
  }, [mode])

  useEffect(() => {
    if (mode !== 'press' && mode !== 'drag') return undefined

    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') cancel()
    }

    window.addEventListener('keydown', escape, true)

    return () => window.removeEventListener('keydown', escape, true)
  }, [mode, cancel])

  useEffect(() => {
    const handle = ref.current
    const cell = handle && cellOf(handle)
    const root = handle && rootOf(handle)

    if (mode !== 'pick' || !handle || !cell) return undefined

    const swallow = (event: Event) => {
      event.stopPropagation()
      event.preventDefault()
    }

    const pick = (event: globalThis.PointerEvent) => {
      const target = event.target as Node

      if (handle.contains(target)) return

      if (!root?.contains(target)) {
        setMode('idle')

        return
      }

      const session = open(cell, live.current.freeze)

      swallow(event)
      finish(session, settle(cell, event.clientX, live.current.bounds, growsRightOf(cell)))
      setMode('idle')
      window.addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', swallow, true), clickGuard)
    }

    const leave = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setMode('idle')
    }

    const blur = () => setMode('idle')

    document.addEventListener('pointerdown', pick, true)
    window.addEventListener('keydown', leave, true)
    handle.addEventListener('blur', blur)

    return () => {
      document.removeEventListener('pointerdown', pick, true)
      window.removeEventListener('keydown', leave, true)
      handle.removeEventListener('blur', blur)
    }
  }, [mode, finish])

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const handle = event.currentTarget
    const cell = cellOf(handle)

    if (!cell || press.current !== null || (event.pointerType === 'mouse' && event.button !== 0)) return

    const growsRight = growsRightOf(cell)
    const box = cell.getBoundingClientRect()

    event.preventDefault()
    setPointerFocus(true)
    handle.focus({ preventScroll: true })
    handle.setPointerCapture?.(event.pointerId)

    press.current = {
      id: event.pointerId,
      x: event.clientX,
      border: growsRight ? box.right : box.left,
      cell,
      growsRight,
      session: undefined,
      moved: false,
      armed: mode === 'pick',
      slop: event.pointerType === 'touch' ? touchSlop : mouseSlop,
      requested: box.width
    }

    setMode('press')
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const active = press.current

    if (!active || active.id !== event.pointerId) return

    const shift = event.clientX - active.x

    if (!active.moved) {
      if (Math.abs(shift) < active.slop) return

      active.moved = true
      active.session = open(active.cell, live.current.freeze)
      setMode('drag')
    }

    active.requested = settle(active.cell, active.border + shift, live.current.bounds, active.growsRight)
  }

  const handleLostCapture = () => {
    if (press.current !== null) cancel()
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const active = press.current

    if (!active || active.id !== event.pointerId) return

    press.current = null

    if (active.session) finish(active.session, active.requested)

    setMode(active.moved || active.armed ? 'idle' : 'pick')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const cell = cellOf(event.currentTarget)

    setPointerFocus(false)

    if (!cell || event.altKey || event.ctrlKey || event.metaKey) return

    if (event.key === 'Enter') {
      event.preventDefault()
      setMode('idle')
      live.current.onReset()

      return
    }

    if (!resizingKeys.includes(event.key)) return

    event.preventDefault()

    const real = cell.getBoundingClientRect().width
    const target = widthAfterKey(event.key, real > 0 ? real : now, bounds, event.shiftKey, isRtl(cell))

    if (target === undefined) return

    const session = open(cell, live.current.freeze)

    write(cell, target)
    finish(session, target)
  }

  const handleDoubleClick = () => {
    setMode('idle')
    live.current.onReset()
  }

  return { ref, mode, now, labelId, pointerFocus, handlers: { onBlur: () => setPointerFocus(false), onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: cancel, onLostPointerCapture: handleLostCapture, onKeyDown: handleKeyDown, onDoubleClick: handleDoubleClick } }
}
