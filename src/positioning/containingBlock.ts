import type { Frame } from './types.ts'

const alwaysProperties = ['transform', 'translate', 'scale', 'rotate', 'perspective'] as const

const filterProperties = ['filter', 'backdropFilter'] as const

const state: { webkit?: boolean | undefined } = {}

const isWebKit = () => (state.webkit ??= typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('-webkit-backdrop-filter', 'none'))

const isSet = (value: string | undefined) => !!value && value !== 'none'

export const isContainingBlock = (style: CSSStyleDeclaration) =>
  alwaysProperties.some((property) => isSet(style[property])) ||
  (!isWebKit() && filterProperties.some((property) => isSet(style[property]))) ||
  /transform|translate|scale|rotate|perspective|filter/.test(style.willChange) ||
  /paint|layout|strict|content/.test(style.contain)

const identity: Frame = { x: 0, y: 0 }

const containingBlockOf = (element: HTMLElement): HTMLElement | undefined => {
  const parent = element.parentElement

  if (!parent) return undefined

  return isContainingBlock(getComputedStyle(parent)) ? parent : containingBlockOf(parent)
}

export const fixedFrameOf = (floating: HTMLElement): Frame => {
  if (getComputedStyle(floating).position !== 'fixed') return identity

  const block = containingBlockOf(floating)

  if (!block) return identity

  const rect = block.getBoundingClientRect()

  return { x: rect.x + block.clientLeft - block.scrollLeft, y: rect.y + block.clientTop - block.scrollTop }
}
