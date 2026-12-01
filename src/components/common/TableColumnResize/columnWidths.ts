import { keyboardStep, keyboardStepLarge } from './defaultData.ts'

import type { TableColumnWidths, WidthBounds } from './types.ts'

export const clampWidth = (value: number, { min, max }: WidthBounds) => Math.min(Math.max(value, min), max ?? Infinity)

export const widthAfterKey = (key: string, current: number, bounds: WidthBounds, shift: boolean, rtl: boolean) => {
  const step = shift ? keyboardStepLarge : keyboardStep
  const direction = rtl ? -1 : 1

  if (key === 'ArrowRight') return clampWidth(current + direction * step, bounds)
  if (key === 'ArrowLeft') return clampWidth(current - direction * step, bounds)
  if (key === 'Home') return bounds.min

  return key === 'End' ? bounds.max : undefined
}

export const withWidth = (widths: TableColumnWidths, key: string, width: number) => (widths[key] === width ? widths : { ...widths, [key]: width })

export const withoutWidth = (widths: TableColumnWidths, key: string | undefined) => {
  if (key === undefined) return Object.keys(widths).length === 0 ? widths : {}
  if (!(key in widths)) return widths

  const { [key]: removed, ...rest } = widths

  void removed

  return rest
}

export const withWidths = (widths: TableColumnWidths, next: TableColumnWidths) => (Object.keys(next).every((key) => widths[key] === next[key]) ? widths : { ...widths, ...next })
