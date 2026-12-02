import { Avatar, Badge, Card, SegmentedControl, Table } from 'enchase'

import { defaultPeriod, deploys, periodIds, variants } from './defaultData.ts'
import { useLandingTexts } from '../../../../useTexts.ts'
import styles from './styles.module.css'

import type { TableColumn } from 'enchase'
import type { Deploy } from './types.ts'

const Deploys = () => {
  const { deploys: texts } = useLandingTexts().stage.app
  const periods = periodIds.map((value) => ({ value, label: texts.periods[value] }))

  const columns: TableColumn<Deploy>[] = [
    { key: 'name', header: texts.columns.service, rowHeader: true, cell: ({ name }) => <span className={styles.name}>{name}</span> },
    { key: 'branch', header: texts.columns.branch, cell: ({ id }) => <code className={styles.branch}>{texts.branches[id]}</code> },
    { key: 'status', header: texts.columns.status, cell: ({ status }) => <Badge variant={variants[status]}>{texts.statuses[status]}</Badge> },
    { key: 'author', header: texts.columns.author, cell: ({ author }) => <Avatar name={author} size="sm" /> }
  ]

  return (
    <Card
      variant="outlined"
      className={styles.deploys}
      header={<span className={styles.name}>{texts.title}</span>}
      headerExtra={
        <span className={styles.period}>
          <SegmentedControl items={periods} defaultValue={defaultPeriod} ariaLabel={texts.period} size="sm" />
        </span>
      }
    >
      <Table columns={columns} rows={deploys} getRowKey={({ id }) => id} ariaLabel={texts.title} size="sm" />
    </Card>
  )
}

export default Deploys
