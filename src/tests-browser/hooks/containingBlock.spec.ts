import { afterEach, describe, expect, it } from 'vitest'
import { computePosition as floatingCompute, flip, hide, offset, shift, size } from '@floating-ui/dom'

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

  for (let index = 0; index < count; index += 1) {
    const maker = pick(next, makers)
    const clip = pick(next, clips)
    const placement = pick(next, placements)
    const border = pick(next, [0, 3])
    const gap = pick(next, [0, 4, 8])
    const padding = pick(next, [0, 8])
    const frame = make(document.body, `position: absolute; left: ${between(next, 0, 500)}px; top: ${between(next, 0, 300)}px; width: ${between(next, 200, 700)}px; height: ${between(next, 160, 400)}px; overflow: ${clip}; border: ${border}px solid black; box-sizing: border-box; ${maker}`)
    const reference = make(frame, `position: absolute; left: ${between(next, -20, 500)}px; top: ${between(next, -20, 300)}px; width: ${between(next, 10, 200)}px; height: ${between(next, 10, 100)}px`)
    const floating = make(frame, `position: fixed; left: 0; top: 0; width: ${between(next, 40, 300)}px; height: ${between(next, 30, 260)}px`)
    const expected = await oracle(reference, floating, placement, gap, padding)
    const actual = computePosition(reference, floating, { placement, offset: gap, padding })
    const mismatch =
      expected.placement !== actual.placement ||
      Math.abs(expected.x - actual.x) > tolerance ||
      Math.abs(expected.y - actual.y) > tolerance ||
      Math.abs(expected.availableWidth - actual.availableWidth) > tolerance ||
      Math.abs(expected.availableHeight - actual.availableHeight) > tolerance ||
      expected.hidden !== actual.referenceHidden

    if (mismatch) divergences.push(`${index} ${JSON.stringify({ maker, clip, placement, border, gap, padding })} expected ${JSON.stringify(expected)} actual ${JSON.stringify({ x: actual.x, y: actual.y, placement: actual.placement, w: actual.availableWidth, h: actual.availableHeight, hidden: actual.referenceHidden })}`)

    cleanups.splice(0).forEach((element) => element.remove())
  }

  return divergences
}

describe('positioner inside an ancestor that is the containing block of fixed boxes', () => {
  it('matches floating-ui when the floating element sits inside a transformed, filtered or contained frame, clipping or not', async () => {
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
    const detected = CSS.supports('-webkit-backdrop-filter', 'none') ? 'WebKit' : 'not WebKit'

    expect(`${maker}: the library puts a fixed box in the ${library}, this browser (${detected}) puts it in the ${browser}`).toBe(`${maker}: the library puts a fixed box in the ${browser}, this browser (${detected}) puts it in the ${browser}`)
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
