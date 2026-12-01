import { useEffect, useState } from 'react'
import { Badge, Button, Icon, Pagination, Table } from 'enchase'
import { useTableColumnResize } from 'enchase/experimental/table-column-resize'
import { useTableVirtualRows } from 'enchase/experimental/table-virtual-rows'
import { compareOrders, defaultBordered, defaultRowOffset, defaultSize, defaultStickyHeader, defaultStriped, hasShipmentDetails, isTallOrder, orderNote, orders, pageSize, serverKeys, serverOrderAt, serverPageSize, serverTotal, shipments, statusLabels, statusVariants, virtualHeight, virtualOrders, virtualTotal, wideTableWidth } from './defaultData.ts'

import type { TableColumn, TableRowKey, TableSort } from 'enchase'
import type { TableColumnWidths, TableResizeColumn } from 'enchase/experimental/table-column-resize'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { Order, Shipment } from './defaultData.ts'
import type { CSSProperties } from 'react'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Order', rowHeader: true },
  { key: 'customer', header: 'Customer' },
  {
    key: 'status',
    header: 'Status',
    cell: (row) => (
      <Badge variant={statusVariants[row.status]} size="sm">
        {statusLabels[row.status]}
      </Badge>
    )
  },
  { key: 'date', header: 'Date' },
  { key: 'total', header: 'Total', align: 'end', cell: (row) => currency.format(row.total) }
]

const sortableColumns = columns.map((column) => ({ ...column, sortable: column.key !== 'status' }))

const nodeColumns: TableColumn<Order>[] = [
  { key: 'id', header: <abbr title="Order number">No.</abbr>, rowHeader: true },
  { key: 'customer', header: 'Customer' },
  { key: 'date', header: 'Date' },
  {
    key: 'total',
    header: (
      <>
        Total <small style={{ fontWeight: 400 }}>(USD)</small>
      </>
    ),
    align: 'end',
    cell: (row) => currency.format(row.total)
  }
]

const shipmentColumns: TableColumn<Shipment>[] = [
  { key: 'id', header: 'Order', rowHeader: true, sticky: 'start' },
  { key: 'customer', header: 'Customer', sticky: 'start' },
  { key: 'city', header: 'City' },
  { key: 'carrier', header: 'Carrier' },
  { key: 'date', header: 'Date' },
  { key: 'items', header: 'Items', align: 'end' },
  { key: 'total', header: 'Total', align: 'end', sticky: 'end', cell: (row) => currency.format(row.total) }
]

const detailsOf = (shipment: Shipment) => (
  <div style={{ display: 'grid', gap: '0.25rem' }}>
    <strong>
      {shipment.items} {shipment.items === 1 ? 'item' : 'items'} for {shipment.customer}
    </strong>
    <span>
      Shipped from the {shipment.city} warehouse with {shipment.carrier}, order placed on {shipment.date}.
    </span>
  </div>
)

const narrow = (width: string): CSSProperties => ({ inlineSize: `min(${width}, 100%)`, '--enchase-table-element-min-width': wideTableWidth }) as CSSProperties

const ExpandedDemo = () => {
  const [expanded, setExpanded] = useState<TableRowKey[]>(['#1042'])
  const rows = shipments.slice(0, 6)

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', inlineSize: 'min(48rem, 100%)' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button size="sm" variant="outline" onClick={() => setExpanded(rows.filter(hasShipmentDetails).map((row) => row.id))}>
          Expand all
        </Button>
        <Button size="sm" variant="outline" onClick={() => setExpanded([])} disabled={expanded.length === 0}>
          Collapse all
        </Button>
        <span style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>{expanded.length} open</span>
      </div>
      <Table
        caption="Shipments"
        columns={[
          { key: 'id', header: 'Order', rowHeader: true },
          { key: 'customer', header: 'Customer' },
          { key: 'city', header: 'City' },
          { key: 'total', header: 'Total', align: 'end', cell: (row) => currency.format(row.total) }
        ]}
        rows={rows}
        getRowKey={(row) => row.id}
        expandedKeys={expanded}
        onExpandedKeysChange={setExpanded}
        isRowExpandable={hasShipmentDetails}
        renderExpandedRow={detailsOf}
        style={{ inlineSize: '100%' }}
      />
    </div>
  )
}

const EverythingDemo = () => {
  const [selected, setSelected] = useState<TableRowKey[]>(['#1042'])

  return (
    <div style={narrow('28rem')}>
      <Table
        caption="Shipments"
        columns={shipmentColumns.map((column) => (column.key === 'customer' ? { ...column, sticky: undefined } : column))}
        rows={shipments}
        getRowKey={(row) => row.id}
        striped
        stickyHeader
        selectedKeys={selected}
        onSelectedKeysChange={setSelected}
        defaultExpandedKeys={['#1041']}
        isRowExpandable={hasShipmentDetails}
        renderExpandedRow={detailsOf}
        style={{ maxBlockSize: '22rem' }}
      />
    </div>
  )
}

const SortableDemo = () => {
  const [sort, setSort] = useState<TableSort>({ key: 'date', direction: 'descending' })
  const rows = [...orders].sort((a, b) => (sort.direction === 'ascending' ? 1 : -1) * compareOrders(a, b, sort.key))

  return (
    <div style={{ display: 'grid', gap: '0.75rem', inlineSize: 'min(48rem, 100%)' }}>
      <Table caption="Orders" columns={sortableColumns} rows={rows.slice(0, 6)} getRowKey={(row) => row.id} sort={sort} onSortChange={setSort} />
      <div style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>
        Sorted by {sort.key}, {sort.direction}
      </div>
    </div>
  )
}

const HooksDemo = () => {
  const [selected, setSelected] = useState<(string | number)[]>(['#1041'])

  return (
    <div
      style={
        {
          inlineSize: 'min(48rem, 100%)',
          '--enchase-table-header-border-width-end': '1px',
          '--enchase-table-header-border-style-end': 'solid',
          '--enchase-table-header-border-color-end': 'var(--enchase-color-border-strong)',
          '--enchase-table-row-background-selected-hover': 'var(--enchase-color-primary-container)'
        } as CSSProperties
      }
    >
      <Table caption="Orders" columns={columns} rows={orders.slice(0, 6)} getRowKey={(row) => row.id} selectedKeys={selected} onSelectedKeysChange={setSelected} />
    </div>
  )
}

const SelectableDemo = () => {
  const [selected, setSelected] = useState<(string | number)[]>(['#1041'])
  const [sort, setSort] = useState<TableSort>({ key: 'date', direction: 'descending' })
  const rows = [...orders].sort((a, b) => (sort.direction === 'ascending' ? 1 : -1) * compareOrders(a, b, sort.key)).slice(0, 6)

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', inlineSize: 'min(48rem, 100%)' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Button size="sm" variant="outline" onClick={() => setSelected([])} disabled={selected.length === 0}>
          Clear selection
        </Button>
        <span style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>{selected.length} selected</span>
      </div>
      <Table caption="Orders" columns={sortableColumns} rows={rows} getRowKey={(row) => row.id} sort={sort} onSortChange={setSort} selectedKeys={selected} onSelectedKeysChange={setSelected} style={{ inlineSize: '100%' }} />
    </div>
  )
}

const ReloadDemo = () => {
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!loading) return undefined

    const timer = setTimeout(() => setLoading(false), 1800)

    return () => clearTimeout(timer)
  }, [loading])

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', inlineSize: 'min(48rem, 100%)' }}>
      <Button size="sm" onClick={() => setLoading(true)} disabled={loading}>
        Reload
      </Button>
      <Table caption="Orders" columns={columns} rows={orders.slice(0, 4)} getRowKey={(row) => row.id} loading={loading} style={{ inlineSize: '100%' }} />
    </div>
  )
}

const PaginatedDemo = () => {
  const [page, setPage] = useState(1)
  const first = (page - 1) * pageSize

  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: 'min(48rem, 100%)' }}>
      <Table caption="Orders" columns={columns} rows={orders.slice(first, first + pageSize)} getRowKey={(row) => row.id} />
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>
          Showing {first + 1} to {Math.min(first + pageSize, orders.length)} of {orders.length}
        </div>
        <Pagination ariaLabel="Order pages" pageCount={Math.ceil(orders.length / pageSize)} page={page} onPageChange={setPage} size="sm" />
      </div>
    </div>
  )
}

const ServerPagesDemo = () => {
  const [page, setPage] = useState(3)
  const [selected, setSelected] = useState<TableRowKey[]>(['#2025'])
  const first = (page - 1) * serverPageSize
  const rows = Array.from({ length: serverPageSize }, (_, index) => serverOrderAt(first + index))

  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: 'min(48rem, 100%)' }}>
      <div style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>
        {selected.length} of {serverTotal} selected
      </div>
      <Table caption="Orders" columns={columns} rows={rows} getRowKey={(row) => row.id} striped rowCount={serverTotal} rowOffset={first} allRowKeys={serverKeys} selectedKeys={selected} onSelectedKeysChange={setSelected} />
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>
          Showing {first + 1} to {first + serverPageSize} of {serverTotal}
        </div>
        <Pagination ariaLabel="Order pages" pageCount={serverTotal / serverPageSize} page={page} onPageChange={setPage} size="sm" />
      </div>
    </div>
  )
}

const virtualColumns: TableColumn<Order>[] = [
  { key: 'id', header: 'Order', rowHeader: true, width: '7rem' },
  { key: 'customer', header: 'Customer' },
  {
    key: 'status',
    header: 'Status',
    width: '7rem',
    cell: (row) => (
      <Badge variant={statusVariants[row.status]} size="sm">
        {statusLabels[row.status]}
      </Badge>
    )
  },
  { key: 'date', header: 'Date', width: '8rem' },
  { key: 'total', header: 'Total', align: 'end', width: '8rem', cell: (row) => currency.format(row.total) }
]

const variedColumns = virtualColumns.map((column) => (column.key === 'customer' ? { ...column, cell: (row: Order) => (isTallOrder(row) ? <span style={{ whiteSpace: 'pre-line' }}>{orderNote(row)}</span> : row.customer) } : column))

const outputStyle: CSSProperties = { fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }

const VirtualRowsDemo = () => {
  const virtual = useTableVirtualRows({ rows: virtualOrders, getRowKey: (row) => row.id, style: { maxBlockSize: virtualHeight } })

  return (
    <div style={{ display: 'grid', gap: '0.75rem', inlineSize: 'min(48rem, 100%)' }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button size="sm" variant="outline" onClick={() => virtual.scrollToIndex(0)}>
          First row
        </Button>
        <Button size="sm" variant="outline" onClick={() => virtual.scrollToIndex(5000, { align: 'center' })}>
          Row 5,001
        </Button>
        <Button size="sm" variant="outline" onClick={() => virtual.scrollToIndex(virtualTotal - 1, { align: 'end' })}>
          Last row
        </Button>
        <span style={outputStyle}>
          Drawing rows {virtual.range.start + 1} to {virtual.range.end} of {virtualTotal}
        </span>
      </div>
      <Table caption="Orders" columns={virtualColumns} stickyHeader striped {...virtual.tableProps} />
    </div>
  )
}

const VirtualPageDemo = () => {
  const virtual = useTableVirtualRows({ rows: virtualOrders, getRowKey: (row) => row.id })

  return (
    <div style={{ display: 'grid', gap: '1rem', inlineSize: 'min(48rem, 100%)' }}>
      <p style={{ margin: 0, ...outputStyle }}>
        The table has no height limit, so the page scrolls it: {virtual.range.end - virtual.range.start} of {virtualTotal} rows are in the page right now.
      </p>
      <Table caption="Orders" columns={virtualColumns} striped {...virtual.tableProps} />
      <p style={{ margin: 0, ...outputStyle }}>The end of the table is the end of the list of {virtualTotal} orders.</p>
    </div>
  )
}

const VirtualVariedDemo = () => {
  const virtual = useTableVirtualRows({ rows: virtualOrders, getRowKey: (row) => row.id, style: { maxBlockSize: virtualHeight } })

  return (
    <div style={{ display: 'grid', gap: '0.75rem', inlineSize: 'min(48rem, 100%)' }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button size="sm" variant="outline" onClick={() => virtual.scrollToIndex(7000, { align: 'start' })}>
          Row 7,001 at the start
        </Button>
        <Button size="sm" variant="outline" onClick={() => virtual.scrollToIndex(2500, { align: 'center' })}>
          Row 2,501 at the center
        </Button>
        <span style={outputStyle}>
          Drawing rows {virtual.range.start + 1} to {virtual.range.end}
        </span>
      </div>
      <Table
        caption="Orders"
        columns={variedColumns}
        stickyHeader
        striped
        isRowExpandable={(row) => row.status !== 'pending'}
        renderExpandedRow={(row) => <p style={{ margin: 0 }}>{`${row.customer} paid ${currency.format(row.total)} on ${row.date}.`}</p>}
        {...virtual.tableProps}
      />
    </div>
  )
}

const VirtualSelectionDemo = () => {
  const [selected, setSelected] = useState<TableRowKey[]>(['#2003'])
  const virtual = useTableVirtualRows({ rows: virtualOrders, getRowKey: (row) => row.id, style: { maxBlockSize: virtualHeight } })

  return (
    <div style={{ display: 'grid', gap: '0.75rem', inlineSize: 'min(48rem, 100%)' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Button size="sm" variant="outline" onClick={() => setSelected([])} disabled={selected.length === 0}>
          Clear selection
        </Button>
        <span style={outputStyle}>
          {selected.length} of {virtualTotal} selected
        </span>
      </div>
      <Table caption="Orders" columns={virtualColumns} stickyHeader selectedKeys={selected} onSelectedKeysChange={setSelected} {...virtual.tableProps} />
    </div>
  )
}

const virtualResizableColumns: TableResizeColumn<Order>[] = virtualColumns.map((column) => ({ ...column, resizable: column.key !== 'status' }))

const VirtualResizeDemo = () => {
  const resize = useTableColumnResize({ columns: virtualResizableColumns, defaultWidths: { customer: 240 } })
  const virtual = useTableVirtualRows({ rows: virtualOrders, getRowKey: (row) => row.id, style: { maxBlockSize: virtualHeight } })

  return (
    <div style={{ inlineSize: 'min(48rem, 100%)' }}>
      <Table caption="Orders" stickyHeader striped {...resize.tableProps} {...virtual.tableProps} columns={resize.columns} />
    </div>
  )
}

const FilterDemo = () => {
  const [onlyPending, setOnlyPending] = useState(false)
  const [sort, setSort] = useState<TableSort>({ key: 'customer', direction: 'ascending' })
  const rows = orders.filter((order) => !onlyPending || order.status === 'pending').sort((a, b) => (sort.direction === 'ascending' ? 1 : -1) * compareOrders(a, b, sort.key))

  const filterColumns = columns.map((column) =>
    column.key === 'customer'
      ? {
          ...column,
          sortable: true,
          headerExtra: (
            <Button size="sm" variant={onlyPending ? 'secondary' : 'ghost'} iconOnly aria-label="Show only pending orders" aria-pressed={onlyPending} onClick={() => setOnlyPending(!onlyPending)} style={{ '--enchase-control-height-sm': '1.5rem' } as CSSProperties}>
              <Icon size={14}>
                <path d="M3 5h18l-7 8v6l-4-2v-4z" />
              </Icon>
            </Button>
          )
        }
      : column
  )

  return (
    <div style={{ inlineSize: 'min(48rem, 100%)' }}>
      <Table caption="Orders" columns={filterColumns} rows={rows.slice(0, 6)} getRowKey={(row) => row.id} sort={sort} onSortChange={setSort} empty="No pending orders" />
    </div>
  )
}

const resizableColumns: TableResizeColumn<Order>[] = columns.map((column) => ({
  ...column,
  sortable: column.key === 'customer' || column.key === 'total',
  resizable: column.key !== 'status',
  maxWidth: column.key === 'customer' ? 360 : undefined
}))

const ResizeDemo = () => {
  const resize = useTableColumnResize({ columns: resizableColumns, defaultWidths: { customer: 220 } })

  return (
    <div style={{ inlineSize: 'min(48rem, 100%)' }}>
      <Table caption="Orders" {...resize.tableProps} columns={resize.columns} rows={orders.slice(0, 6)} getRowKey={(row) => row.id} />
    </div>
  )
}

const ResizeFixedDemo = () => {
  const resize = useTableColumnResize({ columns: shipmentColumns, defaultWidths: { id: 96, customer: 160 } })

  return (
    <div style={narrow('36rem')}>
      <Table caption="Shipments" {...resize.tableProps} columns={resize.columns} rows={shipments.slice(0, 8)} getRowKey={(row) => row.id} stickyHeader style={{ maxBlockSize: '18rem' }} />
    </div>
  )
}

const ControlledResizeDemo = () => {
  const [widths, setWidths] = useState<TableColumnWidths>({ customer: 240, city: 140 })
  const resize = useTableColumnResize({ columns: shipmentColumns.slice(0, 4), widths, onWidthsChange: setWidths })

  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start', inlineSize: 'min(48rem, 100%)' }}>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button size="sm" variant="outline" onClick={() => resize.reset('customer')} disabled={widths.customer === undefined}>
          Reset customer
        </Button>
        <Button size="sm" variant="outline" onClick={() => resize.reset()} disabled={Object.keys(widths).length === 0}>
          Reset all
        </Button>
        <code style={{ fontSize: '0.875rem', color: 'var(--enchase-color-text-secondary)' }}>{JSON.stringify(resize.widths)}</code>
      </div>
      <Table caption="Shipments" {...resize.tableProps} columns={resize.columns} rows={shipments.slice(0, 6)} getRowKey={(row) => row.id} style={{ inlineSize: '100%' }} />
    </div>
  )
}

const meta = {
  title: 'Components/Table',
  component: Table<Order>,
  args: {
    caption: 'Recent orders',
    columns,
    rows: orders.slice(0, 6),
    size: defaultSize,
    striped: defaultStriped,
    bordered: defaultBordered,
    stickyHeader: defaultStickyHeader
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A semantic data table, built from `columns` and `rows`: a `<table>` with a caption (`<caption>`), column headers (`scope="col"`), optional row headers and cells that accept any content through the `cell` function. It is generic: the row type flows from the `rows` to the columns. When the table is wider than the space available, the container scrolls horizontally and becomes a focusable region with the name of the table, for keyboard-only users. Before it scrolls, the table shrinks its columns to their content; `--enchase-table-element-min-width` sets a width that it never goes below. It does not order or paginate the data itself: with `sortable` columns, `sort` and `onSortChange` it draws the sort buttons and marks `aria-sort` while the app orders the `rows`, and for pages you use the `Pagination` next to it. `stickyHeader` keeps the header in view while the rows scroll, `loading` swaps the rows for placeholders, `selectedKeys` adds a column of checkboxes, with a select all in the header, that the app keeps in state, `sticky` on a column keeps it against the start or the end edge while the table scrolls sideways, and `renderExpandedRow` gives each row a button that opens a detail row under it. It accepts a `ref`, which goes to the container, and the attributes of the `<div>`; `className` and `style` go to it as well.'
      }
    }
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 'min(48rem, 100%)' }}>
        <Story />
      </div>
    )
  ],
  argTypes: {
    columns: {
      description:
        'Columns of the table, in the order they appear on screen. Each one has `key` (the field of the row that it shows), `header` (text or nodes, such as an abbreviation or a unit in small type) and, optionally, `cell` (a function that returns the content of the cell of a row), `align` (`start`, `center` or `end`), `width` (CSS width, such as `8rem`), `rowHeader` (its cells become row headers), `sortable` (puts a button in the header, which holds the header, so it cannot hold a button or a link), `sticky` (`start` or `end`: keeps the column against that edge while the table scrolls sideways; see the Sticky columns story) and `headerExtra` (nodes after the header, such as a filter or a menu button; see the With header extra story). Without `cell`, the column shows `row[key]` as text.',
      control: false
    },
    rows: {
      description: 'Rows of the table, one object per row. The row type links the columns to the rows: `TableColumn<Order>[]` with `rows` of `Order`.',
      control: false
    },
    getRowKey: {
      description: 'Returns the stable key of a row, such as the id, so React can reuse the row when the order changes. Without it, the position is used.',
      control: false
    },
    caption: {
      description: 'Title of the table, rendered as a `<caption>` above it, which also gives the accessible name. For a name that is not shown, pass ariaLabel.',
      control: 'text'
    },
    ariaLabel: {
      description: 'Name of the table for screen readers, useful when there is no caption. With both, ariaLabel is used.',
      control: 'text'
    },
    empty: {
      description: 'Content shown in a cell that spans all the columns when there are no rows. Without it, only the header appears.',
      control: 'text'
    },
    size: {
      description: 'Density of the rows: sm is compact and md is the default. The compact density of the whole kit (`data-density` on the `<html>`) keeps the sm rows at the same height.',
      control: 'inline-radio',
      options: ['sm', 'md'],
      table: { defaultValue: { summary: `'${defaultSize}'` } }
    },
    striped: {
      description: 'Alternates the background of the rows to help follow a long row.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultStriped) } }
    },
    bordered: {
      description: 'Draws a line between the columns, in the cells of the header and of the rows, besides the lines between the rows. The color of the line between the columns is `--enchase-table-cell-border-color-end`, which falls back to the color of the line between the rows, and the frame of the table takes `--enchase-table-border-color-bordered` before `--enchase-table-border-color`.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultBordered) } }
    },
    sort: {
      description: 'How the rows are ordered now: `{ key, direction }`, where `key` is the key of a column and `direction` is `ascending` or `descending`. The table marks that column with `aria-sort`, whether it has a button or not, and shows the direction on its button. The rows themselves are yours to order. See the Sortable story.',
      control: false
    },
    onSortChange: {
      description: 'Called when a sort button is activated, with the sort that was asked for: ascending for a column that is not sorted and the opposite direction for the sorted one. It does not change anything by itself: order the rows and pass the new `sort` back. Without it the buttons do nothing.',
      control: false
    },
    stickyHeader: {
      description: 'Keeps the header at the top of the table while the rows scroll under it. It only works when the table has a height limit, such as `style={{ maxBlockSize: "16rem" }}`: without one the page scrolls and the header goes with it.',
      control: 'boolean',
      table: { defaultValue: { summary: String(defaultStickyHeader) } }
    },
    selectedKeys: {
      description: 'The keys of the selected rows, in a list that the app keeps. Passing it, even empty, adds a first column with a checkbox per row and a select all in the header, which is checked when every row is selected and mixed when only some are. A key is what `getRowKey` returns for the row, or its position when there is no `getRowKey`, so pass `getRowKey` when the rows can be sorted or filtered. Keys of rows that are not in the table, such as those of another page, are kept. A selected row has `data-selected`. The table is not a grid, so there is no `aria-selected`.',
      control: false
    },
    onSelectedKeysChange: {
      description: 'Called with the whole new list of keys when a row box or the select all box is used. A row is added at the end or taken out; the select all adds the rows that are missing, or takes out the rows of the table when they are all selected. It does not change anything by itself: pass the list back in `selectedKeys`. The names of the boxes come from the `selectRow` and `selectAllRows` labels, and each row box also reads the row header.',
      control: false
    },
    renderExpandedRow: {
      description: 'Turns the rows into rows that expand: it returns the content of the detail row of a row, which opens right under it. Passing it adds a column after the selection one, with a button per row that reads `aria-expanded` and points to the detail row with `aria-controls`, and a header whose name is hidden from the eye. The detail is one `<tr>` with one `<td>` that spans every column, and it only exists in the DOM while it is open. It takes the width of the visible window of the table, not the scrollable width, so it stays in view when the table scrolls sideways. The detail row has no box and does not count in the selection, in the stripes or in the sort: it follows its row. The name of each button is its own hidden text ("Show details" or "Hide details") followed by the row header, joined by `aria-labelledby`, as in "Show details #1042"; without a row header column the name is the text alone.',
      control: false
    },
    expandedKeys: {
      description: 'The keys of the open rows, in a list that the app keeps. Passing it, even empty, makes the open rows controlled: the table shows what is passed back and reports each change in `onExpandedKeysChange`. A key is what `getRowKey` returns for the row, or its position when there is no `getRowKey`, so pass `getRowKey` when the rows can be sorted or filtered. A key of a row that is not in the table, or of a row that `isRowExpandable` refuses, opens nothing.',
      control: false
    },
    defaultExpandedKeys: {
      description: 'The keys of the rows that start open, when the table keeps the open rows itself (without `expandedKeys`). It is read once.',
      control: false
    },
    onExpandedKeysChange: {
      description: 'Called with the whole new list of keys when a button is used: the row is added at the end or taken out. It runs in the controlled and in the uncontrolled mode. In the controlled one, pass the list back in `expandedKeys`.',
      control: false
    },
    isRowExpandable: {
      description: 'Says whether a row has a detail row. A row that returns `false` gets no button and an empty cell, and never opens, even if its key is in `expandedKeys`. Without it, every row expands.',
      control: false
    },
    rowCount: {
      description: 'The number of rows of the whole set, when `rows` holds only a part of it: a page that comes from the server, or a window of a long list. With it, the `<table>` gets `aria-rowcount` (the count plus the header row) and each row gets `aria-rowindex` (the header is 1 and the data row at position `i` of `rows` is `rowOffset + i + 2`), so a screen reader says "row 23 of 101". A detail row takes the number of the row it opens from, so the count stays the count of records. Without it, nothing is written. See the Pages from the server story.',
      control: false
    },
    rowOffset: {
      description: 'The position, in the whole set, of the first row of `rows`. It moves the `aria-rowindex` of the rows and the stripes: with `striped`, the row at position `p` of the whole set is striped when `p` is odd, wherever the part starts. The index that `cell`, `getRowKey`, `isRowExpandable` and `renderExpandedRow` receive stays the position in `rows`, not in the set.',
      control: false,
      table: { defaultValue: { summary: String(defaultRowOffset) } }
    },
    allRowKeys: {
      description: 'The keys of every row of the whole set, in order, when `rows` holds only a part of it. The select all box in the header then reads and toggles the whole set: it is checked when every key is in `selectedKeys` and mixed when only some are, and it asks for every key, or takes them all out, instead of the keys of the rows on screen. A row box still toggles its own key.',
      control: false
    },
    loading: {
      description: 'Swaps the rows for placeholder rows, as many as the rows or five when there are none, marks the table `aria-busy` and announces the loading label. The `empty` content waits until it stops loading. Pass a boolean always, even false, so the announcement works: the status region is created when the prop is not undefined.',
      control: 'boolean',
      table: { defaultValue: { summary: 'false' } }
    }
  }
} satisfies Meta<typeof Table<Order>>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Striped: Story = {
  args: { striped: true }
}

export const Bordered: Story = {
  args: { bordered: true }
}

export const Small: Story = {
  args: { size: 'sm' }
}

export const WithoutCaption: Story = {
  args: { caption: undefined, ariaLabel: 'Recent orders' }
}

export const Empty: Story = {
  args: { rows: [], empty: 'No orders yet' }
}

export const Scrolls: Story = {
  args: { striped: true },
  render: (args) => (
    <div style={{ inlineSize: 'min(24rem, 100%)' }}>
      <Table {...args} />
    </div>
  )
}

export const NarrowContainer: Story = {
  args: { striped: true, columns: sortableColumns },
  parameters: {
    docs: {
      description: {
        story: 'In a narrow box the table shrinks its columns to their content before it starts to scroll, so the cells wrap onto several lines. A word of a sortable header is never broken in the middle, only between words. To stop the squeeze, set `--enchase-table-element-min-width` on the table or on a parent: the table keeps at least that width and the container scrolls from there. Here the box is 20 rem wide and the hook is 40 rem. Without the hook the layout is the one of the other stories.'
      }
    }
  },
  render: (args) => (
    <div style={{ inlineSize: 'min(20rem, 100%)', '--enchase-table-element-min-width': '40rem' } as CSSProperties}>
      <Table {...args} />
    </div>
  )
}

export const Sortable: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'A column with `sortable` gets a button in its header. The table does not order the rows: `onSortChange` says which sort was asked for, the app orders the `rows` and passes the `sort` back, and the table marks the column with `aria-sort`. Activating a column that is not sorted asks for ascending, and activating the sorted one flips the direction.' } }
  },
  render: () => <SortableDemo />
}

export const StickyHeader: Story = {
  args: { stickyHeader: true, rows: orders, style: { maxBlockSize: '16rem' } },
  parameters: { docs: { description: { story: '`stickyHeader` keeps the header in view while the rows scroll, inside a table that has a height limit: here `style={{ maxBlockSize: "16rem" }}`. While the rows scroll the table is a focusable region, so the keyboard reaches them too.' } } }
}

export const Loading: Story = {
  args: { loading: true },
  parameters: { docs: { description: { story: 'While `loading` is true the rows are replaced by placeholders, the table is marked `aria-busy` and a status message, hidden from the eye, says that it is loading.' } } }
}

export const Reloading: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ReloadDemo />
}

export const WithHeaderNodes: Story = {
  args: { columns: nodeColumns },
  parameters: { docs: { description: { story: 'A `header` can be nodes, such as an abbreviation with its meaning or a unit in small type.' } } }
}

export const WithHeaderExtra: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`headerExtra` on a column puts nodes in the header cell, after the header, in a `table-header-extra` element that sits on the same line and does not make the cell taller (keep the control at 24 px, as the sort button is). With `sortable` it is a sibling of the sort button, never inside it, so the filter below can be a button of its own. The accessible name of the column header stays the header alone: the cell points `aria-labelledby` at the header text, so "Filter" is not read as part of "Customer" in every cell of the column. In an `align: "end"` column the extra goes before the header, so the header text stays flush with the numbers.'
      }
    }
  },
  render: () => <FilterDemo />
}

export const ResizableColumns: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`useTableColumnResize`, from `enchase/experimental/table-column-resize`, gives the columns a handle in `headerExtra` and the widths in `width`. Drag the line at the end of a header, or press Tab to reach it and use the arrows (16 px, 64 px with Shift, Home and End for the limits, Enter for the automatic width). A click on the handle, without moving, waits for a second click anywhere in the table that says where the column ends, for those who cannot drag; Escape or a click outside leaves it. A double click goes back to the automatic width. The status column is not resizable and the customer one stops at 360 px. The first resize gives a width to every column, the one that each had, and only the column that is resized changes: the others do not move, the table grows or shrinks (it scrolls inside its box when it is wider, and leaves empty space at the end when it is narrower), and from then on its width is the sum of the columns. The widths that the browser really gave are the ones kept, so a column does not go below what its content needs.'
      }
    }
  },
  render: () => <ResizeDemo />
}

export const ResizableWithFixedColumns: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The handle stays with its column when the table has fixed columns and a sticky header: the fixed offsets are measured again as a column changes. The handle of a column fixed at the end sits on its start edge, because its end edge is held against the end of the box, and the right arrow still widens it in left-to-right text. The box is 36 rem wide, so the table scrolls sideways inside it.'
      }
    }
  },
  render: () => <ResizeFixedDemo />
}

export const ControlledResize: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`widths` and `onWidthsChange` make the widths the app\'s. The callback runs when a drag ends and at every step of the keyboard, never at every pixel of a drag, and the first call carries the width of every column, because the first resize freezes them all. `reset(key)` takes one column back to the automatic width and `reset()` takes them all. The line next to the buttons is the `widths` that the hook returns.'
      }
    }
  },
  render: () => <ControlledResizeDemo />
}

export const WithPagination: Story = {
  parameters: { controls: { disable: true } },
  render: () => <PaginatedDemo />
}

export const PagesFromTheServer: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'Page 3 of 10 of a set that stays on the server: `rows` holds the ten rows of the page, `rowCount` says there are 100 in all, `rowOffset` says the page starts at row 20 and `allRowKeys` lists the keys of the whole set. A screen reader hears "row 22 of 101" on the first row of the page (the header counts as row 1), the stripes follow the position in the whole set, so they do not flip when a page starts on an odd row, and the box in the header selects the 100 orders, not the ten on screen, and shows mixed when only some of them are selected. The selection survives the change of page.'
      }
    }
  },
  render: () => <ServerPagesDemo />
}

export const VirtualRows: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`useTableVirtualRows`, from `enchase/experimental/table-virtual-rows`, draws only the rows that are in view, plus a margin of ten on each side, out of the 10,000 in `rows`, and the root scrolls the height of all of them. Spread `tableProps` on the `Table`, and give the hook the `style`, `ref` and `className` that the root needs, because the hook writes the room of the rows that are not drawn in variables on the root. The buttons call `scrollToIndex`. The columns that have no `width` share the space equally, because the table uses the fixed layout, so the width of a column does not jump when the rows change. What the window takes away: the search of the browser (Ctrl+F) only finds the rows that are drawn, a screen reader in browse mode only walks them (the table says `aria-rowcount`, so it still says how many there are), Tab only reaches the controls of the rows that are drawn, printing only prints the window, and a browser stops growing an element at about 17 million pixels (Firefox) or 33 million (Chromium and Safari), which is some 400,000 and 800,000 rows of 40 px. Use the pagination, with `rowCount` and `rowOffset`, when those limits matter.'
      }
    }
  },
  render: () => <VirtualRowsDemo />
}

export const VirtualRowsInThePage: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'Without a height limit on the table, the page scrolls and the table is only a long stretch of it: the window is the part of the body that is in view, inside the page and inside every ancestor that clips it. The same hook works when an ancestor with a height limit scrolls.'
      }
    }
  },
  render: () => <VirtualPageDemo />
}

export const VirtualRowsOfDifferentHeights: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'One row in seven has three lines of text, and the rows that are not pending open a detail row. The rows that are drawn are measured, by their key, and the rows that were never drawn count as the average of the closed rows that were measured, or as `estimatedRowHeight` when it is given. A row that opens counts its detail row, so the height of the scroll follows it. When a row above the one in view is measured, the scroll moves by the same amount, so the row in view does not jump, and `scrollToIndex` goes back to the row after the heights on the way are measured, until it stays where it was asked to be.'
      }
    }
  },
  render: () => <VirtualVariedDemo />
}

export const VirtualRowsWithSelection: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The hook gives the table `allRowKeys`, so the box in the header reads and toggles the 10,000 rows, not the ones that are drawn: it asks for the 10,000 keys, and shows mixed while only some are selected. The selection is by key, so a row that leaves the window and comes back is still selected.'
      }
    }
  },
  render: () => <VirtualSelectionDemo />
}

export const VirtualRowsWithColumnResize: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The columns of `useTableColumnResize` and the `tableProps` of both hooks go on the same table. The widths of the columns stay where they are while the window changes rows, and once every column has a width the table is as wide as their sum.'
      }
    }
  },
  render: () => <VirtualResizeDemo />
}

export const Selectable: Story = {
  parameters: {
    controls: { disable: true },
    docs: { description: { story: 'Passing `selectedKeys` adds a column of checkboxes. The select all box in the header is checked when every row is selected and mixed when only some are, and the selected rows are marked with `data-selected`. The app owns the list: `onSelectedKeysChange` gets the whole new list and the table shows what is passed back. The selection follows the record by its key, so it survives sorting, as here.' } }
  },
  render: () => <SelectableDemo />
}

export const CustomHooks: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The header cells draw a separator at the end, except the last one, with `--enchase-table-header-border-width-end`, `-style-end` and `-color-end`: nothing is drawn unless the style is set. A selected row under the pointer takes its background from `--enchase-table-row-background-selected-hover`, which is the background of the selected row without it, and the hover layer stays over it. Select a row and move the pointer over it.'
      }
    }
  },
  render: () => <HooksDemo />
}

export const StickyColumns: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`sticky: "start"` or `"end"` on a column keeps it against that edge while the table scrolls sideways, here the order and the customer at the start and the total at the end. The values are logical, so they mirror in right-to-left text. Only the columns of the run that begins at the first column (`start`) and of the run that ends at the last one (`end`) are fixed; a marked column anywhere else scrolls with the others. A line appears on the inner edge of each group only while there is content scrolled under it. The fixed cells are painted with `--enchase-table-cell-background-sticky`, the page background by default, and inside a `Card`, a `Modal`, a `Drawer` or a `Popover` that surface sets it to its own background, so the fixed cells take the color of the surface the table is on; on any other surface, set the hook there. The offsets are measured, so the columns can have any width. The box here is 36 rem wide and the table is held at 56 rem with `--enchase-table-element-min-width`, so scroll it sideways.'
      }
    }
  },
  render: () => (
    <div style={narrow('36rem')}>
      <Table caption="Shipments" columns={shipmentColumns} rows={shipments.slice(0, 6)} getRowKey={(row) => row.id} />
    </div>
  )
}

export const StickyWithSelectionAndHeader: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The column of checkboxes joins the fixed columns at the start when the first column is fixed, and the sticky header goes over them: the corner where the two cross stays in place whatever the scroll. Every cell of a fixed column is opaque in every state of the row (plain, striped, selected and under the pointer), so nothing shows through. A control that takes the keyboard focus is scrolled out from behind a fixed column. Here the table has a height limit of 18 rem.'
      }
    }
  },
  render: () => {
    const Demo = () => {
      const [selected, setSelected] = useState<TableRowKey[]>(['#1041'])

      return (
        <div style={narrow('36rem')}>
          <Table caption="Shipments" columns={shipmentColumns} rows={shipments} getRowKey={(row) => row.id} striped stickyHeader selectedKeys={selected} onSelectedKeysChange={setSelected} style={{ maxBlockSize: '18rem' }} />
        </div>
      )
    }

    return <Demo />
  }
}

export const ExpandableRows: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'With `renderExpandedRow` every row gets a button in a new column. It opens a detail row right under the row, a single cell that spans every column, and it keeps the focus on the button. The name of the button says which row it opens, by reading the row header. `isRowExpandable` leaves out the rows without detail: here the pending orders have no button. Without `expandedKeys` the table keeps the open rows itself, starting from `defaultExpandedKeys`.'
      }
    }
  },
  render: () => (
    <div style={{ inlineSize: 'min(48rem, 100%)' }}>
      <Table caption="Shipments" columns={columns.slice(0, 2).concat(columns.slice(3))} rows={shipments.slice(0, 6)} getRowKey={(row) => row.id} defaultExpandedKeys={['#1042']} isRowExpandable={hasShipmentDetails} renderExpandedRow={detailsOf} />
    </div>
  )
}

export const ControlledExpansion: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: '`expandedKeys` and `onExpandedKeysChange` make the open rows the app\'s: the callback gets the whole new list of keys and the table shows what is passed back, as with `selectedKeys`. The buttons above the table open and close every row that has a detail.'
      }
    }
  },
  render: () => <ExpandedDemo />
}

export const StickyAndExpandableInNarrowBox: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'Everything together in a box of 28 rem: the order fixed at the start, with the selection and detail columns that go with it, the total fixed at the end, a sticky header, stripes (that follow the data rows and skip the detail ones) and an open detail row. The detail takes the width of the visible window, so its text stays in view when the table scrolls sideways, while the fixed columns stay in place.'
      }
    }
  },
  render: () => <EverythingDemo />
}
