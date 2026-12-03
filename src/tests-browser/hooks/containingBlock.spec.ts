import { afterEach, describe, expect, it, vi } from 'vitest'
import { computePosition as floatingCompute, flip, hide, offset, shift, size } from '@floating-ui/dom'
import { isContainingBlock as floatingIsContainingBlock } from '@floating-ui/utils/dom'

import { computePosition } from '../../positioning/index.ts'
import { isContainingBlock } from '../../positioning/containingBlock.ts'

import type { PlacementInput } from '../../positioning/index.ts'

const tolerance = 0.5

const placements: PlacementInput[] = ['bottom-start', 'bottom', 'top-start', 'top-end', 'right', 'left-start']

const makers = ['transform: translate(23px, 17px)', 'transform: translate(0, 0) scale(1)', 'filter: blur(0px)', 'backdrop-filter: blur(0px)', 'contain: paint', 'will-change: transform', 'perspective: 900px'] as const

const probed = [
  ...makers,
  'translate: 5px 3px',
  'scale: 1.0001',
  'rotate: 0.01deg',
  'will-change: filter',
  'will-change: translate',
  'contain: layout',
  'contain: strict',
  'contain: content',
  'container-type: inline-size',
  'container-type: size',
  'filter: none',
  'will-change: opacity',
  'contain: style'
] as const

const clips = ['visible', 'hidden', 'auto'] as const

const random = (seed: number) => {
  const state = { value: seed }

  return () => {
    state.value = (state.value + 0x6d2b79f5) | 0
    const mixed = Math.imul(state.value ^ (state.value >>> 15), 1 | state.value)
    const final = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed

    return ((final ^ (final >>> 14)) >>> 0) / 4294967296
  }
}

const pick = <Item>(next: () => number, items: readonly Item[]) => items[Math.floor(next() * items.length)]

const between = (next: () => number, low: number, high: number) => Math.round((low + next() * (high - low)) * 100) / 100

const cleanups: HTMLElement[] = []

const make = (parent: HTMLElement, css: string) => {
  const element = document.createElement('div')

  element.style.cssText = css
  parent.append(element)
  cleanups.push(element)

  return element
}

afterEach(() => {
  cleanups.splice(0).forEach((element) => element.remove())
})

const followsFrame = (maker: string) => {
  const frame = make(document.body, `position: absolute; left: 120px; top: 90px; width: 300px; height: 200px; ${maker}`)
  const probe = make(frame, 'position: fixed; left: 0; top: 0; width: 10px; height: 10px')
  const box = probe.getBoundingClientRect()
  const area = frame.getBoundingClientRect()

  return Math.abs(box.left - area.left) < 1 && Math.abs(box.top - area.top) < 1
}

const filterMakers = ['filter: blur(0px)', 'backdrop-filter: blur(0px)']

const equivalentMaker = (maker: string) => (!filterMakers.includes(maker) ? maker : followsFrame(maker) ? 'transform: translate(0, 0)' : '')

const oracle = async (reference: HTMLElement, floating: HTMLElement, placement: PlacementInput, gap: number, padding: number) => {
  const available = { width: 0, height: 0 }
  const result = await floatingCompute(reference, floating, {
    strategy: 'fixed',
    placement: placement as never,
    middleware: [
      offset(gap),
      flip({ padding }),
      shift({ padding }),
      size({
        padding,
        apply: ({ availableWidth, availableHeight }) => {
          available.width = availableWidth
          available.height = availableHeight
        }
      }),
      hide()
    ]
  })

  return { x: result.x, y: result.y, placement: result.placement, availableWidth: available.width, availableHeight: available.height, hidden: result.middlewareData.hide?.referenceHidden ?? false }
}

const compare = async (seed: number, count: number) => {
  const next = random(seed)
  const divergences: string[] = []
  const equivalents = new Map(makers.map((maker) => [maker, equivalentMaker(maker)]))

  for (let index = 0; index < count; index += 1) {
    const maker = pick(next, makers)
    const clip = pick(next, clips)
    const placement = pick(next, placements)
    const border = pick(next, [0, 3])
    const gap = pick(next, [0, 4, 8])
    const padding = pick(next, [0, 8])
    const geometry = {
      frame: [between(next, 0, 500), between(next, 0, 300), between(next, 200, 700), between(next, 160, 400)],
      reference: [between(next, -20, 500), between(next, -20, 300), between(next, 10, 200), between(next, 10, 100)],
      floating: [between(next, 40, 300), between(next, 30, 260)]
    }
    const build = (frameMaker: string) => {
      const frame = make(document.body, `position: absolute; left: ${geometry.frame[0]}px; top: ${geometry.frame[1]}px; width: ${geometry.frame[2]}px; height: ${geometry.frame[3]}px; overflow: ${clip}; border: ${border}px solid black; box-sizing: border-box; ${frameMaker}`)
      const reference = make(frame, `position: absolute; left: ${geometry.reference[0]}px; top: ${geometry.reference[1]}px; width: ${geometry.reference[2]}px; height: ${geometry.reference[3]}px`)
      const floating = make(frame, `position: fixed; left: 0; top: 0; width: ${geometry.floating[0]}px; height: ${geometry.floating[1]}px`)

      return { reference, floating }
    }
    const real = build(maker)
    const twin = maker === equivalents.get(maker) ? real : build(equivalents.get(maker) as string)
    const expected = await oracle(twin.reference, twin.floating, placement, gap, padding)
    const actual = computePosition(real.reference, real.floating, { placement, offset: gap, padding })
    const mismatch =
      expected.placement !== actual.placement ||
      Math.abs(expected.x - actual.x) > tolerance ||
      Math.abs(expected.y - actual.y) > tolerance ||
      Math.abs(expected.availableWidth - actual.availableWidth) > tolerance ||
      Math.abs(expected.availableHeight - actual.availableHeight) > tolerance ||
      expected.hidden !== actual.referenceHidden

    if (mismatch) divergences.push(`${index} ${JSON.stringify({ maker, twin: equivalents.get(maker), clip, placement, border, gap, padding })} expected ${JSON.stringify(expected)} actual ${JSON.stringify({ x: actual.x, y: actual.y, placement: actual.placement, w: actual.availableWidth, h: actual.availableHeight, hidden: actual.referenceHidden })}`)

    cleanups.splice(0).forEach((element) => element.remove())
  }

  return divergences
}

describe('positioner inside an ancestor that is the containing block of fixed boxes', () => {
  it('matches floating-ui when the floating element sits inside a transformed, filtered or contained frame, clipping or not, where a frame with filter or backdrop-filter is compared with floating-ui on a twin frame that has an identity transform if this browser makes it a containing block and nothing if it does not, because the rule of floating-ui for those two is not the reference', async () => {
    const divergences = await compare(53, 900)

    expect(divergences.slice(0, 3)).toEqual([])
  }, 120000)

  it.each(probed)('treats a frame with %s as the containing block of a fixed box exactly when this browser does', (maker) => {
    const frame = make(document.body, `position: absolute; left: 120px; top: 90px; width: 300px; height: 200px; border: 2px solid black; box-sizing: border-box; ${maker}`)
    const probe = make(frame, 'position: fixed; left: 0; top: 0; width: 10px; height: 10px')
    const box = probe.getBoundingClientRect()
    const area = frame.getBoundingClientRect()
    const inFrame = Math.abs(box.left - (area.left + 2)) < 1 && Math.abs(box.top - (area.top + 2)) < 1
    const inWindow = Math.abs(box.left) < 1 && Math.abs(box.top) < 1

    const browser = inFrame ? 'frame' : inWindow ? 'window' : `neither (probe at ${box.left},${box.top})`
    const library = isContainingBlock(getComputedStyle(frame)) ? 'frame' : 'window'
    const floatingUi = floatingIsContainingBlock(getComputedStyle(frame)) ? 'frame' : 'window'

    expect(`${maker}: the library puts a fixed box in the ${library}, this browser puts it in the ${browser} (for information, floating-ui says ${floatingUi})`).toBe(`${maker}: the library puts a fixed box in the ${browser}, this browser puts it in the ${browser} (for information, floating-ui says ${floatingUi})`)
  })

  it('puts a fixed box at the offset of its transformed frame, not at the corner of the window', () => {
    const frame = make(document.body, 'position: absolute; left: 100px; top: 80px; width: 400px; height: 300px; transform: translate(10px, 20px); border: 2px solid black; box-sizing: border-box')
    const reference = make(frame, 'position: absolute; left: 50px; top: 40px; width: 120px; height: 30px')
    const floating = make(frame, 'position: fixed; left: 0; top: 0; width: 100px; height: 60px')
    const rect = reference.getBoundingClientRect()

    const { x, y } = computePosition(reference, floating, { placement: 'bottom-start', offset: 4 })

    floating.style.left = `${x}px`
    floating.style.top = `${y}px`
    const box = floating.getBoundingClientRect()

    expect(Math.abs(box.left - rect.left)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(box.top - (rect.bottom + 4))).toBeLessThanOrEqual(0.5)
  })
})

describe('the answer of the library about filter and backdrop-filter, measured on the browser the first time it meets one of them', () => {
  const conditions: [string, () => () => void][] = [
    ['with the page at rest', () => () => undefined],
    [
      'with the page scrolled before the first measure',
      () => {
        const filler = make(document.body, 'height: 3000px; width: 10px')

        window.scrollTo(0, 400)

        return () => {
          filler.remove()
          window.scrollTo(0, 0)
        }
      }
    ],
    [
      'with the page zoomed before the first measure',
      () => {
        document.documentElement.style.zoom = '1.5'

        return () => document.documentElement.style.removeProperty('zoom')
      }
    ]
  ]

  const word = (framed: boolean) => (framed ? 'frame' : 'window')

  it.each(conditions)('equals what the browser does %s, and leaves the document as it was', async (_name, prepare) => {
    const restore = prepare()

    try {
      vi.resetModules()
      const fresh = await import('../../positioning/containingBlock.ts')
      const before = { html: document.documentElement.children.length, hidden: document.querySelectorAll('[aria-hidden]').length, scrollX: window.scrollX, scrollY: window.scrollY }

      for (const maker of filterMakers) {
        const frame = make(document.body, `position: absolute; left: 120px; top: 90px; width: 300px; height: 200px; ${maker}`)
        const browser = followsFrame(maker)
        const first = fresh.isContainingBlock(getComputedStyle(frame))
        const again = fresh.isContainingBlock(getComputedStyle(frame))
        const floatingUi = floatingIsContainingBlock(getComputedStyle(frame))

        expect(`${maker}: the library says ${word(first)}, then ${word(again)}; this browser puts a fixed box in the ${word(browser)} (for information, floating-ui says ${word(floatingUi)})`).toBe(`${maker}: the library says ${word(browser)}, then ${word(browser)}; this browser puts a fixed box in the ${word(browser)} (for information, floating-ui says ${word(floatingUi)})`)
      }

      expect({ html: document.documentElement.children.length, scrollX: window.scrollX, scrollY: window.scrollY }).toEqual({ html: before.html, scrollX: before.scrollX, scrollY: before.scrollY })
      expect(document.querySelectorAll('[aria-hidden]').length).toBe(before.hidden)
    } finally {
      restore()
    }
  })
})
