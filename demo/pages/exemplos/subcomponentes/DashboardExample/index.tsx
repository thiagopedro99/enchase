import { Avatar, Badge, Card, Progress, SegmentedControl, Table } from 'enchase'
import { useState } from 'react'

import { events, goals, metrics, orders, periods } from './defaultData.ts'
import styles from './styles.module.css'

import type { Order, Period } from './defaultData.ts'
import type { BadgeProps, TableColumn } from 'enchase'

const statusVariants: Record<Order['status'], NonNullable<BadgeProps['variant']>> = {
  Pago: 'success',
  Pendente: 'warning',
  Recusado: 'error'
}

const columns: TableColumn<Order>[] = [
  { key: 'id', header: 'Pedido', rowHeader: true, cell: ({ id }) => id },
  { key: 'customer', header: 'Cliente', cell: ({ customer }) => customer },
  { key: 'plan', header: 'Plano', cell: ({ plan }) => plan },
  { key: 'status', header: 'Situação', cell: ({ status }) => <Badge variant={statusVariants[status]}>{status}</Badge> },
  { key: 'total', header: 'Total', align: 'end', cell: ({ total }) => <span className={styles.nowrap}>{total}</span> }
]

const DashboardExample = () => {
  const [period, setPeriod] = useState<Period>('30d')

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Visão geral</h2>
          <p className={styles.lead}>Como a operação andou no período escolhido.</p>
        </div>

        <SegmentedControl ariaLabel="Período" size="sm" items={periods} value={period} onValueChange={(value) => setPeriod(value as Period)} />
      </div>

      <ul className={styles.metrics}>
        {metrics[period].map(({ label, value, change, good }) => (
          <Card as="li" key={label} className={styles.metric}>
            <span className={styles.label}>{label}</span>
            <span className={styles.value}>{value}</span>
            <Badge variant={good ? 'success' : 'error'} size="sm">
              {change}
            </Badge>
          </Card>
        ))}
      </ul>

      <div className={styles.columns}>
        <Card header="Metas do trimestre">
          <ul className={styles.goals}>
            {goals[period].map(({ label, value }) => (
              <li key={label} className={styles.goal}>
                <span className={styles.goalLabel}>{label}</span>
                <Progress value={value} showValue aria-label={label} />
              </li>
            ))}
          </ul>
        </Card>

        <Card header="Atividade recente">
          <ul className={styles.events}>
            {events.map(({ who, what, when }) => (
              <li key={`${who}-${when}`} className={styles.event}>
                <Avatar name={who} size="sm" />
                <span className={styles.eventText}>
                  <strong>{who}</strong> {what}
                </span>
                <span className={styles.when}>{when}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card header="Últimos pedidos" padding="0">
        <Table ariaLabel="Últimos pedidos" size="sm" columns={columns} rows={orders} getRowKey={({ id }) => id} />
      </Card>
    </div>
  )
}

export default DashboardExample
