import type { Frame } from './types.ts'

const alwaysProperties = ['transform', 'translate', 'scale', 'rotate', 'perspective'] as const

type FilterProperty = 'filter' | 'backdrop-filter'

const state: Partial<Record<FilterProperty, boolean>> = {}

const isSet = (value: string | undefined) => !!value && value !== 'none'

const styled = (declarations: string) => `all:initial;position:fixed;visibility:hidden;pointer-events:none;${declarations};`.replace(/;/g, '!important;')

const probeFilter = (property: FilterProperty) => {
  let frame: HTMLElement | undefined

  try {
    frame = document.createElement('div')
    const child = frame.appendChild(document.createElement('div'))

    frame.style.cssText = styled(`left:37px;top:41px;width:9px;height:9px;${property}:blur(0px);-webkit-${property}:blur(0px)`)
    child.style.cssText = styled('left:0;top:0')
    document.documentElement.append(frame)

    const outer = frame.getBoundingClientRect()
    const inner = child.getBoundingClientRect()

    return !outer.width || Math.abs(inner.left - outer.left) + Math.abs(inner.top - outer.top) < 1
  } catch {
    return true
  } finally {
    frame?.remove()
  }
}

const followsFilter = (property: FilterProperty) => (state[property] ??= probeFilter(property))

export const isContainingBlock = (style: CSSStyleDeclaration) =>
  alwaysProperties.some((property) => isSet(style[property])) ||
  /transform|translate|scale|rotate|perspective|filter/.test(style.willChange) ||
  /paint|layout|strict|content/.test(style.contain) ||
  (isSet(style.filter) && followsFilter('filter')) ||
  (isSet(style.backdropFilter || (style as { webkitBackdropFilter?: string | undefined }).webkitBackdropFilter) && followsFilter('backdrop-filter'))

const identity: Frame = { x: 0, y: 0 }

const containingBlockOf = (element: HTMLElement): HTMLElement | undefined => {
  const parent = element.parentElement

  if (!parent) return undefined

  return isContainingBlock(getComputedStyle(parent)) ? parent : containingBlockOf(parent)
}

export const fixedFrameOf = (floating: HTMLElement): Frame => {
  const block = getComputedStyle(floating).position === 'fixed' ? containingBlockOf(floating) : undefined

  if (!block) return identity

  const rect = block.getBoundingClientRect()

  return { x: rect.x + block.clientLeft - block.scrollLeft, y: rect.y + block.clientTop - block.scrollTop }
}
