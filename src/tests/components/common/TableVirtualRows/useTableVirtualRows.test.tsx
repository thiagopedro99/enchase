import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { act, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { Table } from '@components/common/Table/index.tsx'
import { useTableVirtualRows } from '@components/common/TableVirtualRows/useTableVirtualRows.ts'

import type { TableColumn, TableRowKey } from '@components/common/Table/types.ts'
import type { UseTableVirtualRowsOptions, UseTableVirtualRowsReturn } from '@components/common/TableVirtualRows/types.ts'

type Entry = { id: string; name: string }

const makeEntries = (count: number): Entry[] => Array.from({ length: count }, (_, index) => ({ id: `e${index}`, name: `Entry ${index}` }))

const columns: TableColumn<Entry>[] = [
  { key: 'id', header: 'Id', rowHeader: true },
  { key: 'name', header: 'Name' }
]

type ProbeProps = { rows: Entry[]; options?: Partial<UseTableVirtualRowsOptions<Entry>> | undefined; selectable?: boolean }

const seen: { virtual: UseTableVirtualRowsReturn<Entry> | undefined; renders: number; update: (props: ProbeProps) => void } = { virtual: undefined, renders: 0, update: () => undefined }

const Probe = (initial: ProbeProps) => {
  const [{ rows, options, selectable = false }, setProps] = useState(initial)
  const [selected, setSelected] = useState<TableRowKey[]>([])
  const virtual = useTableVirtualRows({ rows, getRowKey: (entry) => entry.id, ...options })

  seen.update = setProps

  seen.virtual = virtual
  seen.renders += 1

  return <Table caption="Entries" columns={columns} {...(selectable ? { selectedKeys: selected, onSelectedKeysChange: setSelected } : undefined)} {...virtual.tableProps} />
}

const indexesOf = () => [...document.querySelectorAll('tbody tr[data-slot="table-row"]')].map((row) => Number(row.getAttribute('aria-rowindex')) - 2)

const root = () => document.querySelector('[data-slot="table"]') as HTMLElement

describe('useTableVirtualRows without layout', () => {
  it('draws a fixed window from the first row, as many as the initial window, and says how many rows there are', () => {
    renderWithProviders(<Probe rows={makeEntries(10000)} />)

    expect(indexesOf()).toEqual(Array.from({ length: 24 }, (_, index) => index))
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '10001')
    expect(seen.virtual?.range).toEqual({ start: 0, end: 24 })
  })

  it('numbers each row by its place in the whole set, the header being 1', () => {
    renderWithProviders(<Probe rows={makeEntries(100)} />)

    expect(document.querySelector('thead tr')).toHaveAttribute('aria-rowindex', '1')
    expect(document.querySelector('tbody tr')).toHaveAttribute('aria-rowindex', '2')
    expect(document.querySelectorAll('tbody tr[aria-rowindex]')).toHaveLength(24)
  })

  it('draws all the rows when there are fewer than the window', () => {
    renderWithProviders(<Probe rows={makeEntries(7)} />)

    expect(indexesOf()).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(seen.virtual?.range).toEqual({ start: 0, end: 7 })
  })

  it('reads the key of every row once, with the index in the whole set, and not again while the rows are the same', () => {
    const rows = makeEntries(500)
    const keyOf = vi.fn((entry: Entry, index: number) => (index >= 0 ? entry.id : ''))

    renderWithProviders(<Probe rows={rows} options={{ getRowKey: keyOf }} />)

    expect(keyOf).toHaveBeenCalledTimes(500)
    expect(keyOf.mock.calls.map(([, index]) => index)).toEqual(Array.from({ length: 500 }, (_, index) => index))

    keyOf.mockClear()
    act(() => seen.update({ rows, options: { getRowKey: keyOf } }))

    expect(keyOf).not.toHaveBeenCalled()
  })

  it('hands the table the keys of the window, by the index of the window', () => {
    renderWithProviders(<Probe rows={makeEntries(100)} />)
    const props = seen.virtual?.tableProps

    expect(props?.rows.map((row) => row.id)).toEqual(Array.from({ length: 24 }, (_, index) => `e${index}`))
    expect(props?.getRowKey(props.rows[3], 3)).toBe('e3')
    expect(props?.rowCount).toBe(100)
    expect(props?.rowOffset).toBe(0)
    expect(props?.allRowKeys).toHaveLength(100)
    expect(props?.['data-virtual-rows']).toBe('')
    expect(props?.['data-virtual-end']).toBeUndefined()
  })

  it('marks the window that reaches the last row', () => {
    renderWithProviders(<Probe rows={makeEntries(10)} />)

    expect(seen.virtual?.tableProps['data-virtual-end']).toBe('')
    expect(root()).toHaveAttribute('data-virtual-end')
  })

  it('writes the room of the rows that are not drawn in two variables, from the estimate of a row', () => {
    renderWithProviders(<Probe rows={makeEntries(1000)} />)

    expect(root().style.getPropertyValue('--table-virtual-before')).toBe('0px')
    expect(root().style.getPropertyValue('--table-virtual-after')).toBe(`${(1000 - 24) * 44}px`)
  })

  it('takes the estimate of a row from the option', () => {
    renderWithProviders(<Probe rows={makeEntries(1000)} options={{ estimatedRowHeight: 30 }} />)

    expect(root().style.getPropertyValue('--table-virtual-after')).toBe(`${(1000 - 24) * 30}px`)
  })

  it('gives the ref and the style of the app to the root, with the variables of the hook after them', () => {
    const ref = createRef<HTMLDivElement>()

    renderWithProviders(<Probe rows={makeEntries(100)} options={{ ref, style: { maxBlockSize: 300, color: 'rgb(1, 2, 3)' } }} />)

    expect(ref.current).toBe(root())
    expect(root().style.maxBlockSize).toBe('300px')
    expect(root().style.color).toBe('rgb(1, 2, 3)')
    expect(root().style.getPropertyValue('--table-virtual-after')).not.toBe('')
  })

  it('calls a ref that is a function with the root, and with null when the table goes away', () => {
    const ref = vi.fn()
    const { unmount } = renderWithProviders(<Probe rows={makeEntries(20)} options={{ ref }} />)

    expect(ref).toHaveBeenCalledWith(root())

    unmount()

    expect(ref).toHaveBeenLastCalledWith(null)
  })

  it('keeps the window when the rows change and the window still fits, and draws fewer rows when the new set is shorter', () => {
    renderWithProviders(<Probe rows={makeEntries(100)} />)

    act(() => seen.update({ rows: makeEntries(60) }))

    expect(indexesOf().length).toBe(24)
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '61')

    act(() => seen.update({ rows: makeEntries(5) }))

    expect(indexesOf()).toEqual([0, 1, 2, 3, 4])
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '6')
    expect(seen.virtual?.range).toEqual({ start: 0, end: 5 })
  })

  it('draws the rows of the new set when they come from a filter', () => {
    const rows = makeEntries(100)

    renderWithProviders(<Probe rows={rows} />)
    act(() => seen.update({ rows: rows.filter((entry) => Number(entry.id.slice(1)) % 2 === 1) }))

    expect(screen.getAllByRole('rowheader').map((cell) => cell.textContent).slice(0, 3)).toEqual(['e1', 'e3', 'e5'])
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '51')
  })

  it('draws no row and counts the header only for no rows', () => {
    renderWithProviders(<Probe rows={[]} />)

    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '1')
    expect(document.querySelectorAll('tbody tr[data-slot="table-row"]')).toHaveLength(0)
    expect(seen.virtual?.range).toEqual({ start: 0, end: 0 })
  })

  it('checks the box of the header for the whole set, and asks for every key', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Probe rows={makeEntries(10000)} selectable />)

    await user.click(screen.getByRole('checkbox', { name: 'Selecionar todas as linhas' }))

    expect(screen.getByRole('checkbox', { name: 'Selecionar todas as linhas' })).toBeChecked()
    expect(screen.getAllByRole('checkbox')).toHaveLength(25)

    await user.click(screen.getAllByRole('checkbox')[1])

    expect(screen.getByRole('checkbox', { name: 'Selecionar todas as linhas' })).toBePartiallyChecked()
  })

  it('does nothing and does not throw when it scrolls to a row without layout', () => {
    renderWithProviders(<Probe rows={makeEntries(1000)} />)

    expect(() => seen.virtual?.scrollToIndex(500, { align: 'center' })).not.toThrow()
    expect(() => seen.virtual?.scrollToIndex(-3)).not.toThrow()
    expect(indexesOf()[0]).toBe(0)
  })

  it('renders again only when something it holds changes', () => {
    const rows = makeEntries(1000)

    seen.renders = 0

    renderWithProviders(<Probe rows={rows} />)

    const mounted = seen.renders

    act(() => seen.update({ rows }))

    expect(seen.renders).toBe(mounted + 1)
  })

  it('has no axe violations with the count, the indexes and the selection', async () => {
    const { container } = renderWithProviders(<Probe rows={makeEntries(10000)} selectable />)

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('useTableVirtualRows with enabled false', () => {
  it('returns all the rows, with no row count, no variables and no mark', () => {
    renderWithProviders(<Probe rows={makeEntries(300)} options={{ enabled: false }} />)

    expect(document.querySelectorAll('tbody tr[data-slot="table-row"]')).toHaveLength(300)
    expect(screen.getByRole('table')).not.toHaveAttribute('aria-rowcount')
    expect(document.querySelector('[aria-rowindex]')).toBeNull()
    expect(root()).not.toHaveAttribute('data-virtual-rows')
    expect(root().style.getPropertyValue('--table-virtual-after')).toBe('')
    expect(seen.virtual?.range).toEqual({ start: 0, end: 300 })
    expect(seen.virtual?.tableProps.rowCount).toBeUndefined()
    expect(seen.virtual?.tableProps.allRowKeys).toBeUndefined()
  })

  it('listens to no scroll and observes nothing', () => {
    const listen = vi.spyOn(window, 'addEventListener')

    renderWithProviders(<Probe rows={makeEntries(300)} options={{ enabled: false }} />)

    expect(listen.mock.calls.filter(([type]) => type === 'scroll' || type === 'resize')).toEqual([])

    listen.mockRestore()
  })

  it('keeps the ref and the style of the app', () => {
    const ref = createRef<HTMLDivElement>()

    renderWithProviders(<Probe rows={makeEntries(30)} options={{ enabled: false, ref, style: { maxBlockSize: 200 } }} />)

    expect(ref.current).toBe(root())
    expect(root().style.maxBlockSize).toBe('200px')
  })

  it('draws the window again when it is turned on, and all the rows when it is turned off', () => {
    const rows = makeEntries(300)

    renderWithProviders(<Probe rows={rows} options={{ enabled: false }} />)
    act(() => seen.update({ rows, options: { enabled: true } }))

    expect(document.querySelectorAll('tbody tr[data-slot="table-row"]')).toHaveLength(24)
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '301')

    act(() => seen.update({ rows, options: { enabled: false } }))

    expect(document.querySelectorAll('tbody tr[data-slot="table-row"]')).toHaveLength(300)
  })
})
