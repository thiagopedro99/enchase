import { afterEach, describe, expect, it, vi } from 'vitest'

const styleOf = (values: Partial<Record<'transform' | 'translate' | 'scale' | 'rotate' | 'perspective' | 'filter' | 'backdropFilter' | 'willChange' | 'contain', string>>) =>
  ({ transform: 'none', translate: 'none', scale: 'none', rotate: 'none', perspective: 'none', filter: 'none', backdropFilter: 'none', willChange: 'auto', contain: 'none', ...values }) as CSSStyleDeclaration

const load = async (css: unknown) => {
  vi.resetModules()
  vi.stubGlobal('CSS', css)

  return import('../../positioning/containingBlock.ts')
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

const engines = {
  'an engine that is not WebKit': { supports: vi.fn(() => false) },
  WebKit: { supports: vi.fn((property: string) => property === '-webkit-backdrop-filter') }
}

describe.each(Object.entries(engines))('isContainingBlock in %s', (_name, css) => {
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
  ] as const)('is true for %s', async (_property, values) => {
    const { isContainingBlock } = await load(css)

    expect(isContainingBlock(styleOf(values))).toBe(true)
  })

  it('is false for a plain element, for will-change of something else and for contain style', async () => {
    const { isContainingBlock } = await load(css)

    expect(isContainingBlock(styleOf({}))).toBe(false)
    expect(isContainingBlock(styleOf({ willChange: 'opacity' }))).toBe(false)
    expect(isContainingBlock(styleOf({ contain: 'style' }))).toBe(false)
  })
})

describe('isContainingBlock with a filter', () => {
  it('counts filter and backdrop-filter outside WebKit', async () => {
    const { isContainingBlock } = await load(engines['an engine that is not WebKit'])

    expect(isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(true)
    expect(isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))).toBe(true)
  })

  it('does not count filter and backdrop-filter in WebKit, which does not make them a containing block', async () => {
    const { isContainingBlock } = await load(engines.WebKit)

    expect(isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(false)
    expect(isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))).toBe(false)
  })

  it('reads the engine once', async () => {
    const supports = vi.fn(() => true)
    const { isContainingBlock } = await load({ supports })

    isContainingBlock(styleOf({ filter: 'blur(2px)' }))
    isContainingBlock(styleOf({ filter: 'blur(2px)' }))
    isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))

    expect(supports).toHaveBeenCalledTimes(1)
    expect(supports).toHaveBeenCalledWith('-webkit-backdrop-filter', 'none')
  })

  it('treats the engine as not WebKit, without throwing, where CSS or CSS.supports is missing, as in jsdom', async () => {
    const withoutCss = await load(undefined)

    expect(withoutCss.isContainingBlock(styleOf({ filter: 'blur(2px)' }))).toBe(true)

    const withoutSupports = await load({})

    expect(withoutSupports.isContainingBlock(styleOf({ backdropFilter: 'blur(2px)' }))).toBe(true)
    expect(withoutSupports.isContainingBlock(styleOf({}))).toBe(false)
  })
})
