import { afterEach, describe, expect, it, vi } from 'vitest'

type Values = Partial<Record<'transform' | 'translate' | 'scale' | 'rotate' | 'perspective' | 'filter' | 'backdropFilter' | 'webkitBackdropFilter' | 'willChange' | 'contain', string>>

const styleOf = (values: Values) => ({ transform: 'none', translate: 'none', scale: 'none', rotate: 'none', perspective: 'none', filter: 'none', backdropFilter: 'none', willChange: 'auto', contain: 'none', ...values }) as CSSStyleDeclaration

const load = async () => {
  vi.resetModules()

  return import('../../positioning/containingBlock.ts')
}

const rect = (left: number, top: number, width: number, height: number) => ({ left, top, right: left + width, bottom: top + height, x: left, y: top, width, height }) as DOMRect

const layout = (follows: boolean) =>
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const framed = (this as HTMLElement).style.getPropertyValue('width') === '10px'

    if (framed) return rect(37, 41, 10, 10)

    return follows ? rect(37, 41, 1, 1) : rect(0, 0, 1, 1)
  })

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('isContainingBlock', () => {
  it.each([
    ['transform', { transform: 'matrix(1, 0, 0, 1, 0, 0)' }],
    ['translate', { translate: '5px 3px' }],
    ['scale', { scale: '1.5' }],
    ['rotate', { rotate: '10deg' }],
    ['perspective', { perspective: '900px' }],
    ['will-change of a transform', { willChange: 'transform' }],
    ['will-change of a filter', { willChange: 'filter' }],
    ['contain paint', { contain: 'paint' }],
    ['contain layout', { contain: 'layout' }],
    ['contain strict', { contain: 'strict' }],
    ['contain content', { contain: 'content' }]
  ] as const)('is true for %s without measuring anything', async (_property, values) => {
    const probe = layout(false)
    const { isContainingBlock } = await load()

    expect(isContainingBlock(styleOf(values))).toBe(true)
    expect(probe).not.toHaveBeenCalled()
  })

  it('is false for a plain element, for will-change of something else and for contain style, without measuring anything', async () => {
    const probe = layout(false)
    const { isContainingBlock } = await load()

    expect(isContainingBlock(styleOf({}))).toBe(false)
    expect(isContainingBlock(styleOf({ willChange: 'opacity' }))).toBe(false)
    expect(isContainingBlock(styleOf({ contain: 'style' }))).toBe(false)
    expect(probe).not.toHaveBeenCalled()
  })
})

describe('isContainingBlock with filter and backdrop-filter', () => {
  it('measures only when an element with one of them is met, and not at import', async () => {
    const probe = layout(true)
    const createElement = vi.spyOn(document, 'createElement')
    const { isContainingBlock } = await load()

    expect(createElement).not.toHaveBeenCalled()
    expect(probe).not.toHaveBeenCalled()

    isContainingBlock(styleOf({ transform: 'none' }))

    expect(createElement).not.toHaveBeenCalled()

    isContainingBlock(styleOf({ filter: 'blur(2px)' }))

    expect(createElement).toHaveBeenCalledTimes(2)
    expect(probe).toHaveBeenCalledTimes(2)
  })

  it('does not measure when something else already makes the element a containing block', async () => {
    const probe = layout(true)
    const { isContainingBlock } = await load()

    expect(isContainingBlock(styleOf({ filter: 'blur(2px)', transform: 'translate(1px, 1px)' }))).toBe(true)
    expect(isContainingBlock(styleOf({ backdropFilter: 'blur(2px)', contain: 'paint' }))).toBe(true)
    expect(probe).not.toHaveBeenCalled()
  })

  it('says yes when a fixed box inside a frame with the property follows the frame, and no when it stays at the window', async () => {
    layout(true)
    const following = await load()

    expect(following.isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(true)
    expect(following.isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))).toBe(true)

    vi.restoreAllMocks()
    layout(false)
    const staying = await load()

    expect(staying.isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(false)
    expect(staying.isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))).toBe(false)
  })

  it('asks the browser once for each property and keeps the answer', async () => {
    const probe = layout(false)
    const { isContainingBlock } = await load()

    isContainingBlock(styleOf({ filter: 'blur(2px)' }))
    isContainingBlock(styleOf({ filter: 'blur(4px)' }))
    isContainingBlock(styleOf({ filter: 'blur(2px)', willChange: 'opacity' }))

    expect(probe).toHaveBeenCalledTimes(2)

    isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))
    isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))

    expect(probe).toHaveBeenCalledTimes(4)
  })

  it('reads the prefixed backdrop filter of older Safari', async () => {
    layout(true)
    const { isContainingBlock } = await load()

    expect(isContainingBlock(styleOf({ backdropFilter: undefined, webkitBackdropFilter: 'blur(2px)' }))).toBe(true)
  })

  it('leaves the document as it found it: nothing attached, the scroll where it was', async () => {
    layout(true)
    const scroll = vi.spyOn(window, 'scrollTo')
    const { isContainingBlock } = await load()
    const before = document.documentElement.outerHTML

    isContainingBlock(styleOf({ filter: 'blur(2px)' }))
    isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))

    expect(document.documentElement.outerHTML).toBe(before)
    expect(document.documentElement.querySelectorAll('[aria-hidden]')).toHaveLength(0)
    expect(scroll).not.toHaveBeenCalled()
  })

  it('draws the probe where nobody sees it and nobody can touch it, far from the corner and unaffected by the styles of the page', async () => {
    let seen = ''

    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const element = this as HTMLElement

      if (element.style.getPropertyValue('width') === '10px') seen = element.style.cssText

      return element.style.getPropertyValue('width') === '10px' ? rect(37, 41, 10, 10) : rect(37, 41, 1, 1)
    })
    const { isContainingBlock } = await load()

    isContainingBlock(styleOf({ filter: 'blur(2px)' }))

    expect(seen).toContain('position: fixed !important')
    expect(seen).toContain('visibility: hidden !important')
    expect(seen).toContain('pointer-events: none !important')
    expect(seen).toContain('left: 37px !important')
    expect(seen).toContain('top: 41px !important')
  })

  it('treats the element as a containing block, which is what the specification says, where there is no layout, as in jsdom, and leaves nothing behind', async () => {
    const { isContainingBlock } = await load()
    const before = document.documentElement.outerHTML

    expect(isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(true)
    expect(isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))).toBe(true)
    expect(document.documentElement.outerHTML).toBe(before)
  })

  it('treats the element as a containing block when measuring throws, and still removes the probe', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => {
      throw new Error('no layout')
    })
    const { isContainingBlock } = await load()
    const before = document.documentElement.outerHTML

    expect(isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(true)
    expect(document.documentElement.outerHTML).toBe(before)
  })

  it('treats the element as a containing block, without throwing, where there is no document', async () => {
    vi.stubGlobal('document', undefined)
    const { isContainingBlock } = await load()

    expect(isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(true)
  })
})
