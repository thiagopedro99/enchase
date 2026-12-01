import type { KeyboardEvent, PointerEvent, RefObject } from 'react'
import type { SavedWidth } from '../../columnBox.ts'
import type { TableColumnResizeLabels } from '../../locales.ts'
import type { WidthBounds } from '../../types.ts'

export type HandleMode = 'idle' | 'press' | 'drag' | 'pick'

export interface Press {
  id: number
  x: number
  border: number
  cell: HTMLElement
  growsRight: boolean
  saved: SavedWidth
  moved: boolean
  armed: boolean
  slop: number
  requested: number
}

export interface TableResizeHandleProps {
  width: number | undefined
  bounds: WidthBounds
  labels: TableColumnResizeLabels
  onCommit: (width: number) => void
  onReset: () => void
}

export interface UseResizeHandleOptions {
  width: number | undefined
  bounds: WidthBounds
  onCommit: (width: number) => void
  onReset: () => void
}

export interface UseResizeHandleReturn {
  ref: RefObject<HTMLDivElement | null>
  mode: HandleMode
  now: number
  labelId: string | undefined
  pointerFocus: boolean
  handlers: {
    onBlur: () => void
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => void
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => void
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => void
    onPointerCancel: () => void
    onLostPointerCapture: () => void
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
    onDoubleClick: () => void
  }
}
