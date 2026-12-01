import type { Clip, RowElements } from './types.ts'

const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay'

export const bodyOf = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-slot="table-body"]')

export const clippersOf = (root: HTMLElement) => {
  const clippers = [root]

  for (let element = root.parentElement; element; element = element.parentElement) {
    const style = getComputedStyle(element)

    if (style.overflowX !== 'visible' || style.overflowY !== 'visible') clippers.push(element)
  }

  return clippers
}

export const clipOf = (element: HTMLElement): Clip => {
  const top = element.getBoundingClientRect().top + element.clientTop

  return { top, bottom: top + element.clientHeight }
}

export const viewportClip = (): Clip => ({ top: 0, bottom: window.innerHeight })

export const scrollerOf = (clippers: HTMLElement[]) => clippers.find((element) => scrolls(getComputedStyle(element).overflowY) && element.scrollHeight > element.clientHeight + 1) ?? ((document.scrollingElement ?? document.documentElement) as HTMLElement)

export const stickyHeaderSize = (root: HTMLElement) => (root.hasAttribute('data-sticky-header') ? (root.querySelector('[data-slot="table-head"]')?.getBoundingClientRect().height ?? 0) : 0)

export const rowsOf = (body: HTMLElement) => {
  const rows: RowElements[] = []

  for (const child of body.children) {
    const slot = child.getAttribute('data-slot')

    if (slot === 'table-row' && !child.hasAttribute('data-placeholder')) rows.push({ row: child, detail: undefined })
    else if (slot === 'table-detail' && rows.length > 0) rows[rows.length - 1].detail = child
  }

  return rows
}

export const measureRow = ({ row, detail }: RowElements) => {
  const own = row.getBoundingClientRect().height

  return detail ? { height: own + detail.getBoundingClientRect().height, base: 0 } : { height: own, base: own }
}

export const heightOfRow = (elements: RowElements) => measureRow(elements).height
