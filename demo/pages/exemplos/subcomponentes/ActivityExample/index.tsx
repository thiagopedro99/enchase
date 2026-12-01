import { Badge, Button, Card, Input, Select, Table } from 'enchase'
import { EmptyState } from 'enchase/experimental/empty-state'
import { useTableVirtualRows } from 'enchase/experimental/table-virtual-rows'
import { useMemo, useState } from 'react'

import { activities, areaOptions, tableHeight } from './defaultData.ts'
import styles from './styles.module.css'

import type { BadgeVariant, TableColumn } from 'enchase'
import type { Activity, Area } from './defaultData.ts'

const areaVariants: Record<Area, BadgeVariant> = {
  Acesso: 'neutral',
  Pedidos: 'info',
  Cobrança: 'success',
  Equipe: 'warning'
}

const count = new Intl.NumberFormat('pt-BR')

const moment = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })

const columns: TableColumn<Activity>[] = [
  { key: 'time', header: 'Quando', rowHeader: true, width: '10rem', cell: ({ time }) => <span className={styles.nowrap}>{moment.format(new Date(time))}</span> },
  { key: 'person', header: 'Quem', width: '11rem' },
  { key: 'action', header: 'O que fez' },
  { key: 'area', header: 'Área', width: '8rem', cell: ({ area }) => <Badge variant={areaVariants[area]}>{area}</Badge> }
]

const ActivityExample = () => {
  const [search, setSearch] = useState('')
  const [area, setArea] = useState('')

  const found = useMemo(() => {
    const term = search.trim().toLowerCase()

    return activities.filter((activity) => (!area || activity.area === area) && (!term || `${activity.person} ${activity.action}`.toLowerCase().includes(term)))
  }, [search, area])

  const virtual = useTableVirtualRows({ rows: found, getRowKey: ({ id }) => id, className: styles.table, style: { maxBlockSize: tableHeight } })
  const drawn = virtual.range.end - virtual.range.start
  const filtered = search !== '' || area !== ''

  const filter = (change: () => void) => {
    change()
    virtual.scrollToIndex(0)
  }

  const clear = () =>
    filter(() => {
      setSearch('')
      setArea('')
    })

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h2 className={styles.title}>Registro de atividade</h2>
        <p className={styles.lead}>Tudo o que aconteceu na conta, do mais recente ao mais antigo. Abra uma linha para ver de onde veio a ação.</p>
      </div>

      <div className={styles.toolbar}>
        <Input type="search" label="Buscar" placeholder="Pessoa ou ação" wrapperClassName={styles.search} fullWidth value={search} onChange={({ target }) => filter(() => setSearch(target.value))} />
        <Select label="Área" options={areaOptions} wrapperClassName={styles.area} fullWidth value={area} onChange={({ target }) => filter(() => setArea(target.value))} />
        {filtered && (
          <Button variant="ghost" onClick={clear}>
            Limpar filtros
          </Button>
        )}
      </div>

      <div className={styles.summary}>
        <span role="status">{found.length === 1 ? '1 registro' : `${count.format(found.length)} registros`}</span>
        <span className={styles.jumps}>
          <Button variant="outline" size="sm" disabled={found.length === 0} onClick={() => virtual.scrollToIndex(0)}>
            Ir para o mais recente
          </Button>
          <Button variant="outline" size="sm" disabled={found.length === 0} onClick={() => virtual.scrollToIndex(found.length - 1, { align: 'end' })}>
            Ir para o mais antigo
          </Button>
        </span>
      </div>

      <Card padding="0">
        <Table
          ariaLabel="Registro de atividade"
          columns={columns}
          stickyHeader
          renderExpandedRow={({ detail, origin }) => (
            <div className={styles.detail}>
              <span>{detail}</span>
              <span className={styles.origin}>{origin}</span>
            </div>
          )}
          empty={
            <EmptyState
              size="sm"
              title="Nenhum registro com esses filtros"
              description="Mude a busca ou a área para ver outros registros."
              actions={
                <Button variant="outline" size="sm" onClick={clear}>
                  Limpar filtros
                </Button>
              }
            />
          }
          {...virtual.tableProps}
        />
      </Card>

      {found.length > 0 && (
        <p className={styles.note}>
          A tabela desenha só as linhas que estão à vista: {count.format(drawn)} de {count.format(found.length)} agora.
        </p>
      )}
    </div>
  )
}

export default ActivityExample
