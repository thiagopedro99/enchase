import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { Table } from '@components/common/Table/index.tsx'
import { useTableColumnResize } from '@components/common/TableColumnResize/useTableColumnResize.tsx'
import { en } from '@locales/en.ts'

import type { TableColumnWidths, TableResizeColumn, UseTableColumnResizeOptions } from '@components/common/TableColumnResize/types.ts'

type Order = { id: string; customer: string; total: number }

const orders: Order[] = [
  { id: '#1001', customer: 'Ana', total: 120.5 },
  { id: '#1002', customer: 'Bruno', total: 80 }
]

const columns: TableResizeColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true },
  { key: 'customer', header: 'Cliente' },
  { key: 'total', header: 'Total', align: 'end', sortable: true, cell: (row) => `R$ ${row.total.toFixed(2)}` }
]

type Options = Partial<Omit<UseTableColumnResizeOptions<Order>, 'columns'>> & { tableColumns?: TableResizeColumn<Order>[] }

let latest: { widths: TableColumnWidths; reset: (key?: string) => void; props: object } = { widths: {}, reset: () => undefined, props: {} }

const Resizable = ({ tableColumns = columns, ...options }: Options) => {
  const resize = useTableColumnResize({ columns: tableColumns, ...options })

  latest = { widths: resize.widths, reset: resize.reset, props: resize.tableProps }

  return <Table caption="Pedidos" {...resize.tableProps} columns={resize.columns} rows={orders} />
}

const handle = (name: string) => screen.getByRole('separator', { name: new RegExp(`${name}$`) })

const headerCells = () => [...document.querySelectorAll<HTMLElement>('thead th')]

const root = () => document.querySelector('[data-slot="table"]') as HTMLElement

const mouse = (clientX: number, pointerId = 1) => ({ pointerType: 'mouse', pointerId, clientX, clientY: 10, button: 0 })

const layoutLike = (left = 100) =>
  vi.spyOn(HTMLTableCellElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const width = parseFloat(this.style.inlineSize) || 200

    return { left, right: left + width, width, x: left, y: 0, top: 0, bottom: 40, height: 40, toJSON: () => ({}) }
  })

afterEach(() => {
  vi.restoreAllMocks()
  latest = { widths: {}, reset: () => undefined, props: {} }
})

describe('useTableColumnResize handles', () => {
  it('puts a focusable vertical separator with its value and limits in every resizable column', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    const separators = screen.getAllByRole('separator')

    expect(separators).toHaveLength(3)

    for (const separator of separators) {
      expect(separator).toHaveAttribute('tabindex', '0')
      expect(separator).toHaveAttribute('aria-orientation', 'vertical')
      expect(separator).toHaveAttribute('data-slot', 'table-resize-handle')
      expect(separator).toHaveAttribute('aria-valuemin', '64')
      expect(separator).not.toHaveAttribute('aria-valuemax')
    }

    expect(handle('Cliente')).toHaveAttribute('aria-valuenow', '200')
    expect(handle('Pedido')).toHaveAttribute('aria-valuenow', '64')
    expect(within(headerCells()[1]).getByRole('separator')).toBe(handle('Cliente'))
  })

  it('names the handle with the action and then the header, in the locale of the app', () => {
    renderWithProviders(<Resizable />)

    expect(screen.getByRole('separator', { name: 'Redimensionar coluna Cliente' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Cliente' })).toBeInTheDocument()
  })

  it('reads in English with the English locale and takes the labels of the app over the locale', () => {
    const { unmount } = renderWithProviders(<Resizable />, { locale: en })

    expect(screen.getByRole('separator', { name: 'Resize column Cliente' })).toBeInTheDocument()

    unmount()
    renderWithProviders(<Resizable labels={{ resize: 'Changer la largeur de' }} />)

    expect(screen.getByRole('separator', { name: 'Changer la largeur de Cliente' })).toBeInTheDocument()
  })

  it('names the handle after a header that is a node', () => {
    const node = [
      columns[0],
      {
        key: 'total',
        header: (
          <>
            Total <small>(R$)</small>
          </>
        )
      }
    ]

    renderWithProviders(<Resizable tableColumns={node} />)

    expect(screen.getByRole('separator', { name: 'Redimensionar coluna Total (R$)' })).toBeInTheDocument()
  })

  it('has the limits of each column and of the hook, with 64 px as the default minimum', () => {
    renderWithProviders(<Resizable minWidth={80} maxWidth={500} tableColumns={columns.map((column) => (column.key === 'customer' ? { ...column, minWidth: 120, maxWidth: 300 } : column))} />)

    expect(handle('Pedido')).toHaveAttribute('aria-valuemin', '80')
    expect(handle('Pedido')).toHaveAttribute('aria-valuemax', '500')
    expect(handle('Cliente')).toHaveAttribute('aria-valuemin', '120')
    expect(handle('Cliente')).toHaveAttribute('aria-valuemax', '300')
  })

  it('leaves out the handle of a column that is not resizable, and keeps the width it was given', () => {
    renderWithProviders(<Resizable defaultWidths={{ id: 120 }} tableColumns={columns.map((column) => (column.key === 'id' ? { ...column, resizable: false } : column))} />)

    expect(screen.getAllByRole('separator')).toHaveLength(2)
    expect(headerCells()[0].style.inlineSize).toBe('120px')
  })

  it('keeps the extra that a column already had, before the handle, in the same slot', () => {
    renderWithProviders(<Resizable tableColumns={columns.map((column) => (column.key === 'customer' ? { ...column, headerExtra: <button type="button">Filtrar</button> } : column))} />)

    const extra = headerCells()[1].querySelector('[data-slot="table-header-extra"]') as HTMLElement

    expect(within(extra).getByRole('button', { name: 'Filtrar' })).toBeInTheDocument()
    expect(within(extra).getByRole('separator')).toBe(handle('Cliente'))
    expect(extra.firstElementChild).toBe(within(extra).getByRole('button', { name: 'Filtrar' }))
    expect(screen.getByRole('columnheader', { name: 'Cliente' })).toBeInTheDocument()
  })

  it('leaves the width of a column that has no width in the state as the app wrote it', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} tableColumns={columns.map((column) => (column.key === 'id' ? { ...column, width: '8rem' } : column))} />)

    expect(headerCells()[0].style.inlineSize).toBe('8rem')
    expect(headerCells()[1].style.inlineSize).toBe('200px')
    expect(headerCells()[2].style.inlineSize).toBe('')
  })

  it('sets a floor with the width, so that the table scrolls instead of squeezing the column', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    expect(headerCells()[1].style.minInlineSize).toBe('200px')
    expect(headerCells()[0].style.minInlineSize).toBe('')

    act(() => latest.reset('customer'))

    expect(headerCells()[1].style.minInlineSize).toBe('')
    expect(headerCells()[1].style.inlineSize).toBe('')
  })

  it('says in the props of the table whether every column has a width', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    expect(latest.props).toEqual({ 'data-column-resize': 'auto' })
    expect(root()).toHaveAttribute('data-column-resize', 'auto')

    renderWithProviders(<Resizable defaultWidths={{ id: 100, customer: 200, total: 100 }} />)

    expect(latest.props).toEqual({ 'data-column-resize': 'fixed' })
  })

  it('has no axe violations at rest, sorted, and with the handle taking the pick', async () => {
    const { container } = renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    expect(await axe(container)).toHaveNoViolations()

    fireEvent.pointerDown(handle('Cliente'), mouse(300))
    fireEvent.pointerUp(handle('Cliente'), mouse(300))

    expect(handle('Cliente')).toHaveAttribute('data-state', 'active')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('useTableColumnResize with the keyboard', () => {
  it('widens with the right arrow and narrows with the left one, by 16 px, and by 64 px with Shift', () => {
    const onWidthsChange = vi.fn()

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight' })
    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight', shiftKey: true })
    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowLeft' })

    expect(latest.widths.customer).toBe(264)
    expect(onWidthsChange.mock.calls.map(([widths]) => widths.customer)).toEqual([216, 280, 264])
    expect(handle('Cliente')).toHaveAttribute('aria-valuenow', '264')
  })

  it('swaps the arrows in right-to-left text', () => {
    renderWithProviders(
      <div dir="rtl" style={{ direction: 'rtl' }}>
        <Resizable defaultWidths={{ customer: 200 }} />
      </div>
    )

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowLeft' })
    expect(latest.widths.customer).toBe(216)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight', shiftKey: true })
    expect(latest.widths.customer).toBe(152)
  })

  it('stops at the limits, goes to the minimum with Home and to the maximum with End when there is one', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} tableColumns={columns.map((column) => (column.key === 'customer' ? { ...column, minWidth: 100, maxWidth: 230 } : column))} />)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight', shiftKey: true })
    expect(latest.widths.customer).toBe(230)

    fireEvent.keyDown(handle('Cliente'), { key: 'Home' })
    expect(latest.widths.customer).toBe(100)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowLeft', shiftKey: true })
    expect(latest.widths.customer).toBe(100)

    fireEvent.keyDown(handle('Cliente'), { key: 'End' })
    expect(latest.widths.customer).toBe(230)
  })

  it('does nothing with End when the column has no maximum', () => {
    const onWidthsChange = vi.fn()

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)

    fireEvent.keyDown(handle('Cliente'), { key: 'End' })

    expect(onWidthsChange).not.toHaveBeenCalled()
  })

  it('goes back to automatic with Enter and ignores the keys with a modifier', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight', ctrlKey: true })
    expect(latest.widths.customer).toBe(200)

    fireEvent.keyDown(handle('Cliente'), { key: 'Enter' })
    expect(latest.widths).toEqual({})
  })

  it('takes the focus with Tab after the sort button of the same column', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Resizable />)

    await user.tab()
    expect(handle('Pedido')).toHaveFocus()

    await user.tab()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Total' })).toHaveFocus()

    await user.tab()
    expect(handle('Total')).toHaveFocus()
  })
})

describe('useTableColumnResize with the pointer', () => {
  it('writes the width on the cell while it drags, and gives it to the state only when the pointer is released', () => {
    layoutLike()
    const onWidthsChange = vi.fn()
    const target = () => handle('Cliente')

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerMove(target(), mouse(340))

    expect(root()).toHaveAttribute('data-resizing', 'drag')
    expect(target()).toHaveAttribute('data-state', 'active')
    expect(headerCells()[1].style.inlineSize).toBe('240px')

    fireEvent.pointerMove(target(), mouse(360))

    expect(headerCells()[1].style.inlineSize).toBe('260px')
    expect(onWidthsChange).not.toHaveBeenCalled()

    fireEvent.pointerUp(target(), mouse(360))

    expect(onWidthsChange).toHaveBeenCalledTimes(1)
    expect(onWidthsChange).toHaveBeenCalledWith({ id: 200, customer: 260, total: 200 })
    expect(headerCells()[1].style.inlineSize).toBe('260px')
    expect(root()).not.toHaveAttribute('data-resizing')
    expect(target()).not.toHaveAttribute('data-state')
  })

  it('keeps inside the limits of the column while it drags', () => {
    layoutLike()
    const target = () => handle('Cliente')

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} tableColumns={columns.map((column) => (column.key === 'customer' ? { ...column, minWidth: 100, maxWidth: 260 } : column))} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerMove(target(), mouse(600))
    expect(headerCells()[1].style.inlineSize).toBe('260px')

    fireEvent.pointerMove(target(), mouse(-200))
    expect(headerCells()[1].style.inlineSize).toBe('100px')

    fireEvent.pointerUp(target(), mouse(-200))
    expect(latest.widths.customer).toBe(100)
  })

  it('mirrors the drag in right-to-left text, where the border of the column is the left one', () => {
    vi.spyOn(HTMLTableCellElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const width = parseFloat(this.style.inlineSize) || 200

      return { left: 500 - width, right: 500, width, x: 500 - width, y: 0, top: 0, bottom: 40, height: 40, toJSON: () => ({}) }
    })
    const target = () => handle('Cliente')

    renderWithProviders(
      <div dir="rtl" style={{ direction: 'rtl' }}>
        <Resizable defaultWidths={{ customer: 200 }} />
      </div>
    )

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerMove(target(), mouse(270))
    fireEvent.pointerUp(target(), mouse(270))

    expect(latest.widths.customer).toBe(230)
  })

  it('cancels a drag on Escape and restores the width of before, without telling the app', () => {
    layoutLike()
    const onWidthsChange = vi.fn()
    const target = () => handle('Cliente')

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerMove(target(), mouse(380))
    expect(headerCells()[1].style.inlineSize).toBe('280px')

    fireEvent.keyDown(window, { key: 'Escape' })
    fireEvent.pointerUp(target(), mouse(380))

    expect(headerCells()[1].style.inlineSize).toBe('200px')
    expect(headerCells()[1].style.minInlineSize).toBe('200px')
    expect(onWidthsChange).not.toHaveBeenCalled()
    expect(root()).not.toHaveAttribute('data-resizing')
    expect(target()).not.toHaveAttribute('data-state')
  })

  it('does not start with a button of the mouse that is not the main one, and ignores another pointer while one is down', () => {
    layoutLike()
    const target = () => handle('Cliente')

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    fireEvent.pointerDown(target(), { ...mouse(300), button: 2 })
    fireEvent.pointerMove(target(), mouse(340))
    expect(headerCells()[1].style.inlineSize).toBe('200px')

    fireEvent.pointerDown(target(), mouse(300, 1))
    fireEvent.pointerMove(target(), mouse(340, 2))
    expect(headerCells()[1].style.inlineSize).toBe('200px')

    fireEvent.pointerMove(target(), mouse(340, 1))
    expect(headerCells()[1].style.inlineSize).toBe('240px')
  })

  it('goes back to automatic with a double click', () => {
    renderWithProviders(<Resizable defaultWidths={{ customer: 200, id: 100 }} />)

    fireEvent.doubleClick(handle('Cliente'))

    expect(latest.widths).toEqual({ id: 100 })
    expect(headerCells()[1].style.inlineSize).toBe('')
  })

  it('takes a press without a move as the first of two clicks, and shows that it is waiting', () => {
    const target = () => handle('Cliente')

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerUp(target(), mouse(300))

    expect(target()).toHaveAttribute('data-state', 'active')
    expect(target()).toHaveFocus()
    expect(root()).toHaveAttribute('data-resizing', 'pick')

    const hint = document.getElementById(target().getAttribute('aria-describedby') as string) as HTMLElement

    expect(hint).toHaveAttribute('role', 'status')
    expect(hint).toHaveTextContent('Clique ou toque onde a coluna deve terminar')
  })

  it('sets the border of the column where the next click on the table is, and swallows that click', () => {
    layoutLike()
    const onWidthsChange = vi.fn()
    const onClick = vi.fn()
    const target = () => handle('Cliente')

    renderWithProviders(
      <div onClickCapture={onClick}>
        <Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />
      </div>
    )

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerUp(target(), mouse(300))

    fireEvent.pointerDown(screen.getByText('Bruno'), mouse(400, 2))

    expect(latest.widths.customer).toBe(300)
    expect(onWidthsChange).toHaveBeenCalledWith({ id: 200, customer: 300, total: 200 })
    expect(target()).not.toHaveAttribute('data-state')
    expect(root()).not.toHaveAttribute('data-resizing')

    fireEvent.click(screen.getByText('Bruno'))

    expect(onClick).not.toHaveBeenCalled()

    fireEvent.click(screen.getByText('Bruno'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('leaves the two clicks with Escape, with a click outside the table and with a click on the handle again', () => {
    layoutLike()
    const onWidthsChange = vi.fn()
    const target = () => handle('Cliente')

    renderWithProviders(
      <>
        <Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />
        <button type="button">Fora</button>
      </>
    )

    const arm = () => {
      fireEvent.pointerDown(target(), mouse(300))
      fireEvent.pointerUp(target(), mouse(300))
      expect(target()).toHaveAttribute('data-state', 'active')
    }

    arm()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(target()).not.toHaveAttribute('data-state')

    arm()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Fora' }), mouse(50))
    expect(target()).not.toHaveAttribute('data-state')

    arm()
    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerUp(target(), mouse(300))
    expect(target()).not.toHaveAttribute('data-state')

    expect(onWidthsChange).not.toHaveBeenCalled()
    expect(headerCells()[1].style.inlineSize).toBe('200px')
  })

  it('marks the focus that came from the pointer, until a key is pressed or the handle loses the focus', () => {
    const target = () => handle('Cliente')

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerUp(target(), mouse(300))
    expect(target()).toHaveAttribute('data-pointer-focus')

    fireEvent.keyDown(target(), { key: 'Shift' })
    expect(target()).not.toHaveAttribute('data-pointer-focus')

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerUp(target(), mouse(300))
    fireEvent.blur(target())
    expect(target()).not.toHaveAttribute('data-pointer-focus')
  })

  it('does not take a small shake of the pointer for a drag', () => {
    layoutLike()
    const onWidthsChange = vi.fn()
    const target = () => handle('Cliente')

    renderWithProviders(<Resizable defaultWidths={{ customer: 200 }} onWidthsChange={onWidthsChange} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerMove(target(), mouse(301))
    fireEvent.pointerUp(target(), mouse(301))

    expect(onWidthsChange).not.toHaveBeenCalled()
    expect(target()).toHaveAttribute('data-state', 'active')
  })
})

describe('useTableColumnResize when the first interaction freezes the other columns', () => {
  const target = () => handle('Cliente')
  const sizes = () => headerCells().map((cell) => cell.style.inlineSize)

  it('writes the width of every column and of the table while it drags, and gives all of them to the state at the end', () => {
    layoutLike()
    const onWidthsChange = vi.fn()

    renderWithProviders(<Resizable onWidthsChange={onWidthsChange} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerMove(target(), mouse(340))

    expect(sizes()).toEqual(['200px', '240px', '200px'])
    expect(headerCells().map((cell) => cell.style.minInlineSize)).toEqual(['200px', '240px', '200px'])
    expect(document.querySelector('table')?.style.inlineSize).toBe('auto')
    expect(document.querySelector('table')?.style.minInlineSize).toBe('0px')

    fireEvent.pointerUp(target(), mouse(340))

    expect(onWidthsChange).toHaveBeenCalledTimes(1)
    expect(onWidthsChange).toHaveBeenCalledWith({ id: 200, customer: 240, total: 200 })
    expect(latest.widths).toEqual({ id: 200, customer: 240, total: 200 })
    expect(latest.props).toEqual({ 'data-column-resize': 'fixed' })
    expect(document.querySelector('table')?.style.inlineSize).toBe('')
    expect(sizes()).toEqual(['200px', '240px', '200px'])
  })

  it('also freezes the columns that cannot be resized, and the one for the selection', () => {
    layoutLike()

    renderWithProviders(<Resizable tableColumns={columns.map((column) => (column.key === 'total' ? { ...column, resizable: false } : column))} />)

    fireEvent.keyDown(handle('Cliente'), { key: 'ArrowRight' })

    expect(latest.widths).toEqual({ id: 200, customer: 216, total: 200 })
    expect(headerCells()[2].style.inlineSize).toBe('200px')
  })

  it('restores every column and the table on Escape, and the state does not change', () => {
    layoutLike()
    const onWidthsChange = vi.fn()

    renderWithProviders(<Resizable onWidthsChange={onWidthsChange} />)

    fireEvent.pointerDown(target(), mouse(300))
    fireEvent.pointerMove(target(), mouse(380))
    expect(sizes()).toEqual(['200px', '280px', '200px'])

    fireEvent.keyDown(window, { key: 'Escape' })
    fireEvent.pointerUp(target(), mouse(380))

    expect(sizes()).toEqual(['', '', ''])
    expect(headerCells().map((cell) => cell.style.minInlineSize)).toEqual(['', '', ''])
    expect(document.querySelector('table')?.style.inlineSize).toBe('')
    expect(onWidthsChange).not.toHaveBeenCalled()
    expect(latest.widths).toEqual({})
    expect(latest.props).toEqual({ 'data-column-resize': 'auto' })
  })

  it('freezes with a step of the keyboard and tells the app once', () => {
    layoutLike()
    const onWidthsChange = vi.fn()

    renderWithProviders(<Resizable onWidthsChange={onWidthsChange} />)

    fireEvent.keyDown(target(), { key: 'ArrowRight' })

    expect(onWidthsChange).toHaveBeenCalledTimes(1)
    expect(onWidthsChange).toHaveBeenCalledWith({ id: 200, customer: 216, total: 200 })

    fireEvent.keyDown(target(), { key: 'ArrowRight' })

    expect(onWidthsChange).toHaveBeenLastCalledWith({ id: 200, customer: 232, total: 200 })
    expect(onWidthsChange).toHaveBeenCalledTimes(2)
  })

  it('does not freeze in a layout without sizes, and only the column that is resized gets a width', () => {
    renderWithProviders(<Resizable />)

    fireEvent.keyDown(target(), { key: 'ArrowRight' })

    expect(latest.widths).toEqual({ customer: 80 })
  })

  it('goes back to automatic for one column with reset(key) and for all of them with reset()', () => {
    layoutLike()

    renderWithProviders(<Resizable />)

    fireEvent.keyDown(target(), { key: 'ArrowRight' })
    fireEvent.keyDown(target(), { key: 'Enter' })

    expect(latest.widths).toEqual({ id: 200, total: 200 })
    expect(latest.props).toEqual({ 'data-column-resize': 'auto' })

    act(() => latest.reset())

    expect(latest.widths).toEqual({})
    expect(sizes()).toEqual(['', '', ''])
  })
})
