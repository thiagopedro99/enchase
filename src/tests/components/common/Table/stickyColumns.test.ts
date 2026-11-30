import { describe, expect, it } from 'vitest'

import { stickyLayout, stickyProps } from '@components/common/Table/stickyColumns.ts'

import type { TableColumn } from '@components/common/Table/types.ts'

const column = (key: string, sticky?: 'start' | 'end'): TableColumn<unknown> => ({ key, header: key, sticky })

const cells = (columns: TableColumn<unknown>[], leading = 0) => {
  const layout = stickyLayout(columns, leading)

  return columns.map((_, position) => layout.column(position))
}

describe('stickyLayout', () => {
  it('has nothing fixed when no column asks for it', () => {
    const layout = stickyLayout([column('a'), column('b')], 0)

    expect(layout.any).toBe(false)
    expect(cells([column('a'), column('b')])).toEqual([undefined, undefined])
    expect(layout.leading(0)).toBeUndefined()
  })

  it('numbers the start columns from the first one and marks the last of the run as its edge', () => {
    expect(cells([column('a', 'start'), column('b', 'start'), column('c')])).toEqual([
      { side: 'start', index: 0, edge: false },
      { side: 'start', index: 1, edge: true },
      undefined
    ])
  })

  it('numbers the end columns from the last one and marks the first of the run as its edge', () => {
    expect(cells([column('a'), column('b', 'end'), column('c', 'end')])).toEqual([undefined, { side: 'end', index: 1, edge: true }, { side: 'end', index: 0, edge: false }])
  })

  it('ignores a marked column that is not contiguous with the first or the last one', () => {
    expect(cells([column('a'), column('b', 'start'), column('c', 'end'), column('d'), column('e', 'end')])).toEqual([undefined, undefined, undefined, undefined, { side: 'end', index: 0, edge: true }])
    expect(cells([column('a', 'start'), column('b'), column('c', 'start')])).toEqual([{ side: 'start', index: 0, edge: true }, undefined, undefined])
  })

  it('does not take a column marked for the other side into a run', () => {
    expect(cells([column('a', 'end'), column('b', 'start')])).toEqual([undefined, undefined])
  })

  it('fixes every column when all of them are start columns, and none at the end', () => {
    const all = [column('a', 'start'), column('b', 'start')]

    expect(stickyLayout(all, 0).any).toBe(true)
    expect(cells(all).map((cell) => cell?.side)).toEqual(['start', 'start'])
  })

  it('puts the leading columns in front of the start columns, only when there is a start column', () => {
    const layout = stickyLayout([column('a', 'start'), column('b', 'end')], 2)

    expect(layout.leading(0)).toEqual({ side: 'start', index: 0, edge: false })
    expect(layout.leading(1)).toEqual({ side: 'start', index: 1, edge: false })
    expect(layout.column(0)).toEqual({ side: 'start', index: 2, edge: true })
    expect(layout.column(1)).toEqual({ side: 'end', index: 0, edge: true })
    expect(stickyLayout([column('a'), column('b', 'end')], 2).leading(0)).toBeUndefined()
  })

  it('handles an empty list of columns', () => {
    expect(stickyLayout([], 1).any).toBe(false)
  })
})

describe('stickyProps', () => {
  it('writes nothing for a column that is not fixed, and keeps the style it is given', () => {
    expect(stickyProps(undefined)).toEqual({ 'data-sticky': undefined, 'data-sticky-edge': undefined, style: undefined })
    expect(stickyProps(undefined, { inlineSize: '8rem' }).style).toEqual({ inlineSize: '8rem' })
  })

  it('writes the side, the edge and the variable of the offset', () => {
    expect(stickyProps({ side: 'end', index: 1, edge: true })).toEqual({ 'data-sticky': 'end', 'data-sticky-edge': '', style: { '--table-sticky-offset': 'var(--table-sticky-end-1)' } })
    expect(stickyProps({ side: 'start', index: 0, edge: false }, { inlineSize: '8rem' })).toEqual({ 'data-sticky': 'start', 'data-sticky-edge': undefined, style: { inlineSize: '8rem', '--table-sticky-offset': 'var(--table-sticky-start-0)' } })
  })
})
