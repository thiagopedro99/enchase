import { useLayoutEffect } from 'react'

import type { RefObject } from 'react'

const edgeTolerance = 1

const add = (total: number, width: number) => total + width

export const useTableLayout = (containerRef: RefObject<HTMLDivElement | null>, tableRef: RefObject<HTMLTableElement | null>, sticky: boolean, detail: boolean, signature: string) => {
  useLayoutEffect(() => {
    const container = containerRef.current
    const table = tableRef.current

    if (!container || !table || (!sticky && !detail)) return

    const written = new Set<string>()
    const cells = () => [...(table.tHead?.querySelectorAll<HTMLElement>('[data-sticky]') ?? [])]

    const write = (name: string, value: number) => {
      written.add(name)
      container.style.setProperty(name, `${value}px`)
    }

    const place = (side: string, widths: number[]) => {
      widths.forEach((_, index) => write(`--table-sticky-${side}-${index}`, widths.slice(0, index).reduce(add, 0)))
      write(`--table-sticky-${side}-size`, widths.reduce(add, 0))
    }

    const scrolled = () => {
      const distance = Math.abs(container.scrollLeft)

      container.toggleAttribute('data-scrolled-start', distance > edgeTolerance)
      container.toggleAttribute('data-scrolled-end', container.scrollWidth - container.clientWidth - distance > edgeTolerance)
    }

    const measure = () => {
      const widthsOf = (side: string) => cells().filter((cell) => cell.dataset.sticky === side).map((cell) => cell.getBoundingClientRect().width)
      const start = widthsOf('start')
      const end = widthsOf('end').reverse()
      const visible = container.clientWidth

      if (sticky) scrolled()

      if (detail) write('--table-visible-width', visible)

      if (!sticky) return

      place('start', start)
      place('end', end)
    }

    const reveal = (event: FocusEvent) => {
      const target = event.target as HTMLElement

      if (target !== container && !target.closest('[data-sticky]') && target.matches(':focus-visible')) target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    }

    const resizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)

    measure()
    resizes?.observe(container)

    if (sticky) {
      container.addEventListener('scroll', scrolled, { passive: true })
      container.addEventListener('focusin', reveal)
      resizes?.observe(table)
      cells().forEach((cell) => resizes?.observe(cell))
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
