import { Table } from '@components/common/Table/index.tsx'
import { useTableColumnResize } from '@components/common/TableColumnResize/useTableColumnResize.tsx'

import type { TableResizeColumn } from '@components/common/TableColumnResize/types.ts'

type Order = { id: string; customer: string }

const columns: TableResizeColumn<Order>[] = [
  { key: 'id', header: 'Order', rowHeader: true },
  { key: 'customer', header: 'Customer', sortable: true, maxWidth: 400 },
  { key: 'note', header: 'Note', resizable: false }
]

export const ResizableTableCase = () => {
  const resize = useTableColumnResize({ columns, defaultWidths: { customer: 200 } })

  return <Table caption="Orders" {...resize.tableProps} columns={resize.columns} rows={[{ id: '#1', customer: 'Ana' }]} />
}
