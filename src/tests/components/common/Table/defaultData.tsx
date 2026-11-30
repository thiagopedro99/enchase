import { Table } from '@components/common/Table/index.tsx'

import type { TableColumn } from '@components/common/Table/types.ts'

export type Order = { id: string; customer: string; total: number; paid: boolean }

export const orders: Order[] = [
  { id: '#1001', customer: 'Ana', total: 120.5, paid: true },
  { id: '#1002', customer: 'Bruno', total: 80, paid: false },
  { id: '#1003', customer: 'Carla', total: 45.9, paid: true },
  { id: '#1004', customer: 'Diego', total: 310, paid: false }
]

export const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true },
  { key: 'customer', header: 'Cliente' },
  { key: 'total', header: 'Total', align: 'end', cell: (row) => `R$ ${row.total.toFixed(2)}` }
]

export const sortableColumns: TableColumn<Order>[] = columns.map((column) => ({ ...column, sortable: true }))

export const byId = (row: Order) => row.id

export const plainTables = {
  plain: <Table caption="Pedidos" columns={columns} rows={orders} />,
  labelled: <Table ariaLabel="Lista de pedidos" columns={columns} rows={orders} getRowKey={byId} />,
  striped: <Table caption="Pedidos" columns={columns} rows={orders} striped bordered size="sm" />,
  sortable: <Table caption="Pedidos" columns={sortableColumns} rows={orders} sort={{ key: 'customer', direction: 'descending' }} onSortChange={() => undefined} />,
  widths: <Table columns={[{ key: 'id', header: 'Pedido', width: '8rem' }, { key: 'customer', header: 'Cliente', align: 'center' }]} rows={orders} />,
  empty: <Table columns={columns} rows={[]} empty="Nenhum pedido" />,
  headerOnly: <Table columns={columns} rows={[]} />,
  loading: <Table caption="Pedidos" columns={columns} rows={orders} loading />,
  loadingWithoutRows: <Table columns={columns} rows={[]} loading />,
  loaded: <Table caption="Pedidos" columns={columns} rows={orders} loading={false} />,
  stickyHeader: <Table caption="Pedidos" columns={columns} rows={orders} stickyHeader style={{ maxBlockSize: '12rem' }} />,
  selection: <Table caption="Pedidos" columns={columns} rows={orders} getRowKey={byId} selectedKeys={['#1002', '#1004']} onSelectedKeysChange={() => undefined} />,
  selectionWithoutRowHeader: <Table columns={columns.map(({ rowHeader, ...column }) => (void rowHeader, column))} rows={orders} selectedKeys={[1]} />,
  selectionEmpty: <Table columns={columns} rows={[]} empty="Nenhum pedido" selectedKeys={[]} />,
  selectionLoading: <Table caption="Pedidos" columns={columns} rows={orders} selectedKeys={[0]} loading />,
  everything: <Table caption="Pedidos" columns={sortableColumns} rows={orders} getRowKey={byId} selectedKeys={['#1001', '#1002', '#1003', '#1004']} sort={{ key: 'id', direction: 'ascending' }} stickyHeader striped bordered size="sm" className="mine" data-testid="orders" />
}
