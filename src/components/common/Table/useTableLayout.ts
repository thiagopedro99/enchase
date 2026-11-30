import { useLayoutEffect } from 'react'

import type { RefObject } from 'react'

const edgeTolerance = 1

const keyboardFocus = (target: HTMLElement) => {
  try {
    return target.matches(':focus-visible')
  } catch {
    return false
  }
}

const sum = (widths: number[]) => widths.reduce((total, width) => total + width, 0)

const offsetsOf = (widths: number[]) => widths.map((_, index) => sum(widths.slice(0, index)))

export const useTableLayout = (containerRef: RefObject<HTMLDivElement | null>, tableRef: RefObject<HTMLTableElement | null>, sticky: boolean, detail: boolean, signature: string) => {
  useLayoutEffect(() => {
    const container = containerRef.current
    const table = tableRef.current

    if (!container || !table || (!sticky && !detail)) return

    const written = new Set<string>()

    const write = (name: string, value: string) => {
      written.add(name)
      container.style.setProperty(name, value)
    }

    const flag = (name: string, on: boolean) => {
      if (container.hasAttribute(name) === on) return

      if (on) container.setAttribute(name, '')
      else container.removeAttribute(name)
    }

    const stickyCells = () => [...(table.tHead?.rows[0]?.cells ?? [])].filter((cell) => cell.dataset.sticky !== undefined)

    const scrolled = () => {
      const distance = Math.abs(container.scrollLeft)

      flag('data-scrolled-start', distance > edgeTolerance)
      flag('data-scrolled-end', container.scrollWidth - container.clientWidth - distance > edgeTolerance)
    }

    const measure = () => {
      const cells = stickyCells()
      const visible = container.clientWidth
      const startWidths = cells.filter((cell) => cell.dataset.sticky === 'start').map((cell) => cell.getBoundingClientRect().width)
      const endWidths = cells
        .filter((cell) => cell.dataset.sticky === 'end')
        .map((cell) => cell.getBoundingClientRect().width)
        .reverse()

      if (sticky) scrolled()

      if (detail) write('--table-visible-width', `${visible}px`)

      if (!sticky) return

      offsetsOf(startWidths).forEach((offset, index) => write(`--table-sticky-start-${index}`, `${offset}px`))
      offsetsOf(endWidths).forEach((offset, index) => write(`--table-sticky-end-${index}`, `${offset}px`))
      write('--table-sticky-start-size', `${sum(startWidths)}px`)
      write('--table-sticky-end-size', `${sum(endWidths)}px`)
    }

    const reveal = (event: FocusEvent) => {
      const target = event.target

      if (!(target instanceof HTMLElement) || target === container || target.closest('[data-sticky]') || !keyboardFocus(target)) return

      target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    }

    measure()

    if (sticky) {
      container.addEventListener('scroll', scrolled, { passive: true })
      container.addEventListener('focusin', reveal)
    }

    const resizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)

    resizes?.observe(container)

    if (sticky) {
      resizes?.observe(table)
      stickyCells().forEach((cell) => resizes?.observe(cell))
    }

    return () => {
      resizes?.disconnect()
      container.removeEventListener('scroll', scrolled)
      container.removeEventListener('focusin', reveal)
      written.forEach((name) => container.style.removeProperty(name))
      container.removeAttribute('data-scrolled-start')
      container.removeAttribute('data-scrolled-end')
    }
  }, [containerRef, tableRef, sticky, detail, signature])
}
