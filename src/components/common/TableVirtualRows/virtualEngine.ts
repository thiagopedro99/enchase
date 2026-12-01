import { flushSync } from 'react-dom'

import { bodyOf, clipOf, clippersOf, heightOfRow, measureRow, rowsOf, scrollerOf, stickyHeaderSize, viewportClip } from './tableBox.ts'
import { alignedShift, bandOf, coversBand, sameWindow, windowFor } from './visibleWindow.ts'
import { defaultOverscan, settlePasses, settleTolerance } from './defaultData.ts'

import type { TableRowKey } from '../Table/types.ts'
import type { MeasuredRow, RowPositions } from './rowPositions.ts'
import type { RowElements, ScrollAlign, WindowRange } from './types.ts'

export interface EngineModel {
  positions: RowPositions
  keys: TableRowKey[]
  known: Map<TableRowKey, MeasuredRow>
}

export interface EngineInput {
  root: HTMLElement | null
  enabled: boolean
  model: EngineModel
  range: WindowRange
  overscan: number
}

interface Pending {
  index: number
  align: ScrollAlign
  stable: number
  passes: number
}

interface Anchor {
  index: number
  top: number
}

type Mode = 'scroll' | 'sync' | 'resize'

const inputEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown']

export const pixels = (value: number) => `${Math.round(value * 100) / 100}px`

export const createVirtualEngine = (setRange: (range: WindowRange) => void) => {
  let root: HTMLElement | null = null
  let body: HTMLElement | null = null
  let enabled = false
  let model: EngineModel | undefined
  let range: WindowRange = { start: 0, end: 0 }
  let overscan = defaultOverscan
  let clippers: HTMLElement[] = []
  let scroller: HTMLElement | undefined
  let observer: ResizeObserver | undefined
  let mutations: MutationObserver | undefined
  let laidOut = false
  let anchor: Anchor | undefined
  let ownScroll = Number.NaN
  let pending: Pending | undefined
  let scrollFrame = 0
  let stepFrame = 0
  let wakeFrame = 0
  let watchFrame = 0
  let committing = false
  let lastFocused: Element | undefined
  const observed = new Set<Element>()
  const watched = new Set<Element>()
  const elements = new Map<number, RowElements>()
  const indexes = new WeakMap<Element, number>()

  const hasLayout = () => body !== null && body.getBoundingClientRect().height > 0

  const clips = () => [...clippers.map(clipOf), viewportClip()]

  const paint = () => {
    if (!root || !model) return

    const { positions } = model

    root.style.setProperty('--table-virtual-before', pixels(positions.offsetOf(range.start)))
    root.style.setProperty('--table-virtual-after', pixels(positions.total() - positions.offsetOf(range.end)))
  }

  const commit = (next: WindowRange) => {
    if (sameWindow(next, range)) return

    releaseFocus(next)

    if (committing) setRange(next)
    else flushSync(() => setRange(next))
  }

  const collect = () => {
    if (!body) return

    const next = new Set<Element>()

    elements.clear()

    rowsOf(body)
      .slice(0, range.end - range.start)
      .forEach((item, offset) => {
        const index = range.start + offset

        elements.set(index, item)
        indexes.set(item.row, index)
        next.add(item.row)

        if (!item.detail) return

        indexes.set(item.detail, index)
        next.add(item.detail)
      })

    observed.forEach((element) => {
      if (next.has(element)) return

      observer?.unobserve(element)
      observed.delete(element)
    })

    next.forEach((element) => {
      if (observed.has(element)) return

      observer?.observe(element)
      observed.add(element)
    })
  }

  const absorb = (only?: Iterable<number>) => {
    if (!model) return false

    const { positions, keys, known } = model
    let changed = false

    for (const index of only ?? [...elements.keys()]) {
      const item = elements.get(index)

      if (!item) continue

      const measured = measureRow(item)

      if (!positions.measure(index, measured.height, measured.base)) continue

      known.set(keys[index], measured)
      changed = true
    }

    return changed
  }

  const scrollBy = (shift: number) => {
    const target = scroller ?? scrollerOf(clippers)

    target.scrollTop += shift
    ownScroll = target.scrollTop
  }

  const correct = () => {
    paint()

    if (pending || !anchor) return

    const item = elements.get(anchor.index)

    if (!item) return

    const shift = item.row.getBoundingClientRect().top - anchor.top

    if (Math.abs(shift) >= settleTolerance) scrollBy(shift)
  }

  const record = (bodyTop: number, visibleTop: number) => {
    if (!model || range.end <= range.start) return

    const { positions } = model
    const top = (index: number) => elements.get(index)?.row.getBoundingClientRect()
    let index = Math.min(Math.max(positions.indexAt(visibleTop - bodyTop), range.start), range.end - 1)

    while (index > range.start && (top(index - 1)?.bottom ?? 0) > visibleTop + settleTolerance) index -= 1
    while (index < range.end - 1 && (top(index)?.bottom ?? Infinity) <= visibleTop + settleTolerance) index += 1

    anchor = { index, top: top(index)?.top ?? bodyTop + positions.offsetOf(index) }
  }

  const watch = () => {
    if (!observer || !root) return

    const wanted = new Set<Element>()

    if (!laidOut || scroller === root) wanted.add(root)
    else if (scroller && scroller !== document.scrollingElement && scroller !== document.documentElement && scroller !== document.body) wanted.add(scroller)

    watched.forEach((element) => {
      if (wanted.has(element)) return

      observer?.unobserve(element)
      watched.delete(element)
    })

    wanted.forEach((element) => {
      if (watched.has(element)) return

      observer?.observe(element)
      watched.add(element)
    })
  }

  const update = (mode: Mode) => {
    if (!enabled || !root || !body || !model) return

    laidOut = hasLayout()

    if (!laidOut) {
      watch()

      return
    }

    const { positions } = model
    const header = () => (scroller === root ? stickyHeaderSize(root) : 0)

    const read = () => {
      const bodyTop = body?.getBoundingClientRect().top ?? 0

      return { bodyTop, band: bandOf(bodyTop, clips(), positions.total()) }
    }

    scroller = scrollerOf(clippers)
    watch()

    let { bodyTop, band } = read()

    const own = mode === 'scroll' && Math.abs(scroller.scrollTop - ownScroll) < 1

    if (mode === 'resize' || (mode === 'scroll' && !own) || !anchor) record(bodyTop, bodyTop + Math.min(band.top + header(), band.bottom))

    if (mode !== 'sync' && absorb()) {
      correct()
      ;({ bodyTop, band } = read())
    }

    if (mode === 'resize' || !coversBand(range, positions, band, overscan)) commit(windowFor(positions, band, overscan))
  }

  const targetShift = ({ index, align }: Pending) => {
    if (!model || !body || !root) return 0

    const { positions } = model
    const item = elements.get(index)
    const rowTop = item ? item.row.getBoundingClientRect().top : body.getBoundingClientRect().top + positions.offsetOf(index)
    const rowHeight = item ? heightOfRow(item) : positions.heightOf(index)
    const all = clips()
    const visibleTop = Math.max(...all.map((clip) => clip.top)) + (scroller === root ? stickyHeaderSize(root) : 0)
    const visibleBottom = Math.min(...all.map((clip) => clip.bottom))

    return alignedShift(align, rowTop, rowHeight, visibleTop, Math.max(0, visibleBottom - visibleTop))
  }

  const step = () => {
    stepFrame = 0

    const target = pending

    if (!target || !enabled || !root || !body || !model || !hasLayout()) {
      pending = undefined

      return
    }

    update('resize')

    const shift = targetShift(target)

    if (Math.abs(shift) < settleTolerance) target.stable += 1
    else {
      target.stable = 0
      scrollBy(shift)
    }

    target.passes -= 1

    if (target.stable >= 2 || target.passes <= 0) {
      pending = undefined
      anchor = undefined
      update('sync')

      return
    }

    stepFrame = requestAnimationFrame(step)
  }

  const onScroll = (event: Event) => {
    const target = event.target

    if (!root || !(target instanceof Node) || !target.contains(root) || scrollFrame !== 0) return

    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      update('scroll')
    })
  }

  const onWindowResize = () => {
    if (!root) return

    clippers = clippersOf(root)
    update('resize')
  }

  const arrive = () => {
    wakeFrame = 0

    if (!enabled || !root || !body || !model || !hasLayout()) return

    clippers = clippersOf(root)
    scroller = scrollerOf(clippers)
    watch()
    anchor = undefined
    collect()
    absorb()
    correct()
    update('resize')
  }

  const onResize = (entries: ResizeObserverEntry[]) => {
    const changed = new Set<number>()
    let outerChanged = false

    for (const entry of entries) {
      const index = indexes.get(entry.target)

      if (index === undefined) outerChanged = true
      else changed.add(index)
    }

    if (!enabled || !root || !body || !model) return

    const was = laidOut

    laidOut = hasLayout()

    if (!laidOut) {
      if (watchFrame === 0) {
        watchFrame = requestAnimationFrame(() => {
          watchFrame = 0
          watch()
        })
      }

      return
    }

    if (!was && wakeFrame === 0) wakeFrame = requestAnimationFrame(arrive)

    if (wakeFrame !== 0) return

    if (changed.size > 0 && absorb(changed)) {
      correct()
      update('sync')
    }

    if (!outerChanged) return

    clippers = clippersOf(root)
    update('resize')
  }

  const onMutate = () => {
    if (!enabled || !body || !model || !hasLayout()) return

    collect()

    if (!absorb()) return

    correct()
    update('sync')
  }

  const cancel = () => {
    pending = undefined
  }

  const focusRoot = () => {
    if (!root) return

    if (!root.hasAttribute('tabindex')) root.tabIndex = -1

    root.focus({ preventScroll: true })
  }

  const onFocusIn = (event: FocusEvent) => {
    lastFocused = event.target instanceof Element ? event.target : undefined
  }

  const onFocusOut = (event: FocusEvent) => {
    if (event.relatedTarget instanceof Node) lastFocused = undefined
  }

  const forget = () => {
    lastFocused = undefined
  }

  const keepFocus = () => {
    if (!lastFocused || lastFocused.isConnected || (document.activeElement !== document.body && document.activeElement !== null)) return

    lastFocused = undefined
    focusRoot()
  }

  const releaseFocus = (next: WindowRange) => {
    const active = document.activeElement
    const row = root && active && root !== active && root.contains(active) ? active.closest('[data-slot="table-row"], [data-slot="table-detail"]') : null
    const index = row ? indexes.get(row) : undefined

    if (index !== undefined && (index < next.start || index >= next.end)) focusRoot()
  }

  const detach = () => {
    window.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', onWindowResize)
    inputEvents.forEach((type) => window.removeEventListener(type, cancel, true))
    window.removeEventListener('pointerdown', forget, true)
    root?.removeEventListener('focusin', onFocusIn)
    root?.removeEventListener('focusout', onFocusOut)
    observer?.disconnect()
    mutations?.disconnect()
    observer = undefined
    mutations = undefined
    observed.clear()
    elements.clear()
    watched.clear()
    laidOut = false
    cancelAnimationFrame(scrollFrame)
    cancelAnimationFrame(stepFrame)
    cancelAnimationFrame(wakeFrame)
    cancelAnimationFrame(watchFrame)
    watchFrame = 0
    wakeFrame = 0
    scrollFrame = 0
    stepFrame = 0
    pending = undefined
    anchor = undefined
    lastFocused = undefined
  }

  const attach = (nextRoot: HTMLElement | null, nextEnabled: boolean) => {
    if (nextRoot === root && nextEnabled === enabled) return

    detach()

    root = nextRoot
    enabled = nextEnabled
    body = root ? bodyOf(root) : null

    if (!root || !enabled) return

    clippers = clippersOf(root)
    observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(onResize)
    mutations = typeof MutationObserver === 'undefined' || !body ? undefined : new MutationObserver(onMutate)
    if (body) mutations?.observe(body, { childList: true })
    window.addEventListener('scroll', onScroll, { capture: true, passive: true })
    window.addEventListener('resize', onWindowResize)
    inputEvents.forEach((type) => window.addEventListener(type, cancel, { capture: true, passive: true }))
    window.addEventListener('pointerdown', forget, { capture: true, passive: true })
    root.addEventListener('focusin', onFocusIn)
    root.addEventListener('focusout', onFocusOut)
  }

  const sync = (input: EngineInput) => {
    committing = true

    try {
      if (input.model !== model) anchor = undefined

      model = input.model
      range = input.range
      overscan = input.overscan

      attach(input.root, input.enabled)

      if (!enabled || !root || !body) return

      keepFocus()

      laidOut = hasLayout()

      if (!laidOut) {
        collect()
        watch()

        return
      }

      collect()
      absorb()
      correct()
      update('sync')
    } finally {
      committing = false
    }
  }

  const scrollToIndex = (index: number, align: ScrollAlign) => {
    if (!enabled || !model || model.positions.count === 0) return

    pending = { index: Math.min(Math.max(Math.trunc(index), 0), model.positions.count - 1), align, stable: 0, passes: settlePasses }

    if (stepFrame === 0) stepFrame = requestAnimationFrame(step)
  }

  const destroy = () => {
    detach()
    root = null
    body = null
    enabled = false
  }

  return { sync, scrollToIndex, destroy }
}
