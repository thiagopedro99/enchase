import { part, parts } from '../../../support/hookProbes.ts'
import { frames } from '../../../support/settle.ts'

import type { TableColumn } from '@components/common/Table/types.ts'
import type { UseTableVirtualRowsReturn } from '@components/common/TableVirtualRows/types.ts'

export type Item = { id: string; name: string; value: number; tall: boolean }

export const makeItems = (count: number, tallEvery = 0): Item[] => Array.from({ length: count }, (_, index) => ({ id: `r${index}`, name: `Linha ${index}`, value: index, tall: tallEvery > 0 && index % tallEvery === 3 }))

export const items = makeItems(10000)

export const variedItems = makeItems(10000, 7)

export const columns: TableColumn<Item>[] = [
  { key: 'id', header: 'Id', rowHeader: true, width: '6rem' },
  {
    key: 'name',
    header: 'Nome',
    cell: (row) => (row.tall ? <span style={{ whiteSpace: 'pre-line' }}>{`${row.name}\nsegunda linha\nterceira linha`}</span> : row.name)
  },
  { key: 'value', header: 'Valor', align: 'end', width: '6rem' }
]

export type Seen = { virtual: UseTableVirtualRowsReturn<Item> | undefined; renders: number; setRows: (rows: Item[]) => void; selected: (string | number)[] }

export const seen: Seen = { virtual: undefined, renders: 0, setRows: () => undefined, selected: [] }

export const root = () => part('table')

export const dataRows = () => parts('table-row')

export const rowIndexOf = (row: Element) => Number(row.getAttribute('aria-rowindex')) - 2

export const indexes = () => dataRows().map(rowIndexOf)

export const rect = (element: Element) => element.getBoundingClientRect()

export const headerBottom = () => rect(parts('table-header')[0]).bottom

export const maxScroll = (element: HTMLElement) => element.scrollHeight - element.clientHeight

export const rootBand = () => {
  const box = rect(root())

  return { top: Math.max(headerBottom(), box.top + root().clientTop), bottom: box.top + root().clientTop + root().clientHeight }
}

export const pageBand = () => {
  const box = rect(part('table-body'))

  return { top: Math.max(0, box.top), bottom: Math.min(window.innerHeight, box.bottom) }
}

export const blankPoints = ({ top, bottom }: { top: number; bottom: number }) => {
  const x = rect(root()).left + 24
  const blank: number[] = []

  for (let y = Math.ceil(top) + 2; y < bottom - 2; y += 5) {
    const hit = document.elementFromPoint(x, y)

    if (!hit?.closest('[data-slot="table-row"], [data-slot="table-detail"]')) blank.push(Math.round(y))
  }

  return blank
}

export const firstVisible = (top: number) => dataRows().find((row) => rect(row).bottom > top + 0.5) as HTMLElement

export const waitFrames = (count = 2) => frames(count)

export const brief = (value: unknown) => JSON.stringify(value)
