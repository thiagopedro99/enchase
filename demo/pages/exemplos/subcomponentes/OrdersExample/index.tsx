import { Badge, Button, Card, Input, Menu, Pagination, Select, Table, useToast } from 'enchase'
import { DateRangePicker } from 'enchase/experimental/date-range-picker'
import { EmptyState } from 'enchase/experimental/empty-state'
import { useTableColumnResize } from 'enchase/experimental/table-column-resize'
import { Timeline } from 'enchase/experimental/timeline'
import { ChevronDownIcon } from 'enchase/icons'
import { useMemo, useState } from 'react'

import { historyOf, orders, pageSize, statusOptions } from './defaultData.ts'
import styles from './styles.module.css'

import type { BadgeVariant, TableRowKey, TableSort } from 'enchase'
import type { DateRange } from 'enchase/experimental/date-range-picker'
import type { TableResizeColumn } from 'enchase/experimental/table-column-resize'
import type { Order, Status } from './defaultData.ts'

const statusVariants: Record<Status, BadgeVariant> = {
  Pago: 'success',
  Pendente: 'warning',
  Recusado: 'error',
  Reembolsado: 'neutral'
}

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' })

const noPeriod: DateRange = { start: null, end: null }

const within = ({ date }: Order, { start, end }: DateRange) => (!start || date >= start) && (!end || date <= end)

const compare = (a: Order, b: Order, key: string) => {
  if (key === 'total') return a.total - b.total
  if (key === 'date') return a.date.localeCompare(b.date)

  return a.id - b.id
}

const OrdersExample = () => {
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [period, setPeriod] = useState<DateRange>(noPeriod)
  const [sort, setSort] = useState<TableSort>({ key: 'date', direction: 'descending' })
  const [selected, setSelected] = useState<TableRowKey[]>([])
  const [page, setPage] = useState(1)

  const found = useMemo(() => {
    const term = search.trim().toLowerCase()
    const direction = sort.direction === 'ascending' ? 1 : -1

    return orders
      .filter((order) => !status || order.status === status)
      .filter((order) => within(order, period))
      .filter((order) => !term || `${order.id} ${order.customer} ${order.email}`.toLowerCase().includes(term))
      .sort((a, b) => compare(a, b, sort.key) * direction)
  }, [search, status, period, sort])

  const pageCount = Math.max(1, Math.ceil(found.length / pageSize))
  const current = Math.min(page, pageCount)
  const first = (current - 1) * pageSize
  const rows = found.slice(first, first + pageSize)
  const foundKeys = useMemo(() => found.map(({ id }) => id), [found])
  const filtered = search !== '' || status !== '' || period.start !== null

  const filter = (change: () => void) => {
    change()
    setPage(1)
    setSelected([])
  }

  const clear = () =>
    filter(() => {
      setSearch('')
      setStatus('')
      setPeriod(noPeriod)
    })

  const columns: TableResizeColumn<Order>[] = [
    { key: 'id', header: 'Pedido', rowHeader: true, sortable: true, sticky: 'start', cell: ({ id }) => `#${id}` },
    {
      key: 'customer',
      header: 'Cliente',
      cell: ({ customer, email }) => (
        <span className={styles.customer}>
          <span className={styles.name}>{customer}</span>
          <span className={styles.email}>{email}</span>
        </span>
      )
    },
    { key: 'status', header: 'Situação', cell: (order) => <Badge variant={statusVariants[order.status]}>{order.status}</Badge> },
    { key: 'date', header: 'Data', sortable: true, cell: ({ date }) => <span className={styles.nowrap}>{day.format(new Date(date))}</span> },
    { key: 'total', header: 'Total', align: 'end', sortable: true, cell: ({ total }) => <span className={styles.nowrap}>{money.format(total)}</span> },
    {
      key: 'actions',
      header: 'Ações',
      align: 'end',
      resizable: false,
      cell: ({ id }) => (
        <Menu
          ariaLabel={`Ações do pedido #${id}`}
          placement="bottom-end"
          items={[
            { id: 'nota', label: 'Baixar nota fiscal', onSelect: () => toast.info(`Aqui baixaria a nota do pedido #${id}.`) },
            { id: 'sep', separator: true },
            { id: 'reembolsar', label: 'Reembolsar', onSelect: () => toast.warning(`Reembolso do pedido #${id}: este exemplo não envia nada.`) }
          ]}
        >
          <Button variant="ghost" size="sm" className={styles.nowrap} aria-label={`Ações do pedido #${id}`}>
            Ações
            <ChevronDownIcon size={16} />
          </Button>
        </Menu>
      )
    }
  ]

  const resize = useTableColumnResize({ columns })

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h2 className={styles.title}>Pedidos</h2>
        <p className={styles.lead}>Busque, filtre, ordene e redimensione as colunas, abra uma linha para ver o histórico do pedido e selecione várias para agir de uma vez.</p>
      </div>

      <div className={styles.toolbar}>
        <Input type="search" label="Buscar" placeholder="Número, cliente ou e-mail" wrapperClassName={styles.search} fullWidth value={search} onChange={({ target }) => filter(() => setSearch(target.value))} />
        <Select label="Situação" options={statusOptions} wrapperClassName={styles.status} fullWidth value={status} onChange={({ target }) => filter(() => setStatus(target.value))} />
        <DateRangePicker label="Período" locale="pt-BR" min="2026-11-01" max="2026-11-30" wrapperClassName={styles.period} value={period} onValueChange={(range) => filter(() => setPeriod(range))} />
        {filtered && (
          <Button variant="ghost" onClick={clear}>
            Limpar filtros
          </Button>
        )}
      </div>

      <div className={styles.summary} role="status">
        {selected.length > 0 ? (
          <>
            <span>{selected.length === 1 ? '1 pedido selecionado' : `${selected.length} pedidos selecionados`}</span>
            <Button variant="outline" size="sm" onClick={() => toast.success(`${selected.length} pedido(s) exportado(s). Este exemplo não gera arquivo.`)}>
              Exportar seleção
            </Button>
          </>
        ) : (
          <span>{found.length === 1 ? '1 pedido' : `${found.length} pedidos`}</span>
        )}
      </div>

      <Card padding="0">
        <Table
          ariaLabel="Pedidos"
          {...resize.tableProps}
          className={styles.table}
          columns={resize.columns}
          rows={rows}
          rowCount={found.length}
          rowOffset={first}
          allRowKeys={foundKeys}
          getRowKey={({ id }) => id}
          sort={sort}
          onSortChange={setSort}
          selectedKeys={selected}
          onSelectedKeysChange={setSelected}
          renderExpandedRow={(order) => <Timeline ariaLabel={`Histórico do pedido #${order.id}`} size="sm" items={historyOf(order)} />}
          empty={
            <EmptyState
              size="sm"
              title="Nenhum pedido com esses filtros"
              description="Mude a busca ou a situação para ver outros pedidos."
              actions={
                <Button variant="outline" size="sm" onClick={clear}>
                  Limpar filtros
                </Button>
              }
            />
          }
        />
      </Card>

      {pageCount > 1 && <Pagination ariaLabel="Páginas de pedidos" className={styles.pagination} pageCount={pageCount} page={current} onPageChange={setPage} />}
    </div>
  )
}

export default OrdersExample
