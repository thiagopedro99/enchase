import { Table } from '@components/common/Table/index.tsx'
import { useTableVirtualRows } from '@components/common/TableVirtualRows/useTableVirtualRows.ts'

import type { TableColumn } from '@components/common/Table/types.ts'

type Entry = { id: string; name: string }

const columns: TableColumn<Entry>[] = [
  { key: 'id', header: 'Id', rowHeader: true },
  { key: 'name', header: 'Name', sortable: true }
]

const entries: Entry[] = Array.from({ length: 5000 }, (_, index) => ({ id: `e${index}`, name: `Entry ${index}` }))

export const VirtualRowsTableCase = () => {
  const virtual = useTableVirtualRows({ rows: entries, getRowKey: (entry) => entry.id, style: { maxBlockSize: 320 } })

  return <Table caption="Entries" columns={columns} striped selectedKeys={['e3']} onSelectedKeysChange={() => undefined} {...virtual.tableProps} />
}
