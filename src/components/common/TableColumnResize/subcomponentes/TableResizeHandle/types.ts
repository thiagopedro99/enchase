import type { KeyboardEvent, PointerEvent, RefObject } from 'react'
import type { Session } from '../../columnBox.ts'
import type { TableColumnResizeLabels } from '../../locales.ts'
import type { WidthBounds } from '../../types.ts'

export type HandleMode = 'idle' | 'press' | 'drag' | 'pick'

export interface Press {
  id: number
  x: number
  border: number
  cell: HTMLElement
  growsRight: boolean
  session: Session | undefined
  moved: boolean
  armed: boolean
  slop: number
  requested: number
}

export interface TableResizeHandleProps {
  width: number | undefined
  bounds: WidthBounds
  labels: TableColumnResizeLabels
  freeze: boolean
  onCommit: (width: number, row?: number[]) => void
  onReset: () => void
}

export interface TableColumnFloorProps {
  width: number | undefined
}

export interface UseResizeHandleOptions {
  width: number | undefined
  bounds: WidthBounds
  freeze: boolean
  onCommit: (width: number, row?: number[]) => void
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
