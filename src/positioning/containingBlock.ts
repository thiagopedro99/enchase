import type { Frame } from './types.ts'

const alwaysProperties = ['transform', 'translate', 'scale', 'rotate', 'perspective'] as const

type FilterProperty = 'filter' | 'backdropFilter'

const state: Partial<Record<FilterProperty, boolean>> = {}

const isSet = (value: string | undefined) => !!value && value !== 'none'

const neutral = ['visibility:hidden', 'pointer-events:none', 'display:block', 'margin:0', 'padding:0', 'border:0', 'overflow:visible', 'right:auto', 'bottom:auto', 'transform:none', 'translate:none', 'scale:none', 'rotate:none', 'perspective:none', 'filter:none', 'backdrop-filter:none', '-webkit-backdrop-filter:none', 'will-change:auto', 'contain:none', 'transition:none', 'animation:none']

const declare = (declarations: string[]) => declarations.map((declaration) => `${declaration}!important`).join(';')

const probeFilter = (property: FilterProperty) => {
  if (typeof document === 'undefined' || !document.documentElement) return true

  const frame = document.createElement('div')
  const probe = document.createElement('div')
  const filter = property === 'filter' ? ['filter:blur(0px)'] : ['backdrop-filter:blur(0px)', '-webkit-backdrop-filter:blur(0px)']

  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = declare([...neutral, 'position:fixed', 'left:37px', 'top:41px', 'width:10px', 'height:10px', ...filter])
  probe.style.cssText = declare([...neutral, 'position:fixed', 'left:0', 'top:0', 'width:1px', 'height:1px'])
  frame.append(probe)

  try {
    document.documentElement.append(frame)

    const outer = frame.getBoundingClientRect()
    const inner = probe.getBoundingClientRect()

    if (!outer.width && !outer.height) return true

    return Math.abs(inner.left - outer.left) < 1 && Math.abs(inner.top - outer.top) < 1
  } catch {
    return true
  } finally {
    frame.remove()
  }
}

const followsFilter = (property: FilterProperty) => (state[property] ??= probeFilter(property))

const backdropOf = (style: CSSStyleDeclaration) => style.backdropFilter || (style as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter

export const isContainingBlock = (style: CSSStyleDeclaration) =>
  alwaysProperties.some((property) => isSet(style[property])) ||
  /transform|translate|scale|rotate|perspective|filter/.test(style.willChange) ||
  /paint|layout|strict|content/.test(style.contain) ||
  (isSet(style.filter) && followsFilter('filter')) ||
  (isSet(backdropOf(style)) && followsFilter('backdropFilter'))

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
