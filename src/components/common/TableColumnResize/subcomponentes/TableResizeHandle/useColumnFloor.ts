import { useLayoutEffect } from 'react'

import { cellOf } from '../../columnBox.ts'

import type { RefObject } from 'react'

export const useColumnFloor = (ref: RefObject<HTMLElement | null>, width: number | undefined) => {
  useLayoutEffect(() => {
    const cell = ref.current && cellOf(ref.current)

    if (!cell) return undefined

    if (width === undefined) cell.style.removeProperty('min-inline-size')
    else cell.style.minInlineSize = `${width}px`

    return () => {
      cell.style.removeProperty('min-inline-size')
    }
  }, [ref, width])
}
