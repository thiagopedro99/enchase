import { useState } from 'react'

import { Table } from '@components/common/Table/index.tsx'
import { useTableVirtualRows } from '@components/common/TableVirtualRows/useTableVirtualRows.ts'
import { columns, items, seen } from './probes.tsx'

import type { CSSProperties, ReactNode } from 'react'
import type { TableColumn, TableProps, TableRowKey } from '@components/common/Table/types.ts'
import type { UseTableVirtualRowsOptions } from '@components/common/TableVirtualRows/types.ts'
import type { Item } from './probes.tsx'

export type DemoProps = {
  rows?: Item[]
  height?: number | null
  tableColumns?: TableColumn<Item>[]
  options?: Partial<UseTableVirtualRowsOptions<Item>>
  table?: Partial<TableProps<Item>>
  before?: ReactNode
  after?: ReactNode
  width?: number | string
  selectable?: boolean
}

export const Demo = ({ rows = items, height = 480, tableColumns = columns, options, table, before, after, width, selectable = false }: DemoProps) => {
  const [current, setCurrent] = useState(rows)
  const [selected, setSelected] = useState<TableRowKey[]>([])
  const virtual = useTableVirtualRows({ rows: current, getRowKey: (row) => row.id, style: height === null ? undefined : { maxBlockSize: height }, ...options })

  seen.virtual = virtual
  seen.renders += 1
  seen.setRows = setCurrent
  seen.selected = selected

  const selection = selectable ? { selectedKeys: selected, onSelectedKeysChange: setSelected } : undefined

  return (
    <div style={{ inlineSize: width } as CSSProperties}>
      {before}
      <Table caption="Linhas" columns={tableColumns} stickyHeader={height !== null} {...selection} {...virtual.tableProps} {...table} />
      {after}
    </div>
  )
}
