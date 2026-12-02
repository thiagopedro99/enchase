import { Avatar, Badge, Progress, Table } from 'enchase'

import { useShowcaseTexts } from '../../../../useTexts.ts'
import { projects, variants } from './defaultData.ts'
import styles from './styles.module.css'

import type { TableColumn } from 'enchase'
import type { Project } from './types.ts'

const DataDemo = () => {
  const { data } = useShowcaseTexts()

  const columns: TableColumn<Project>[] = [
    { key: 'name', header: data.project, rowHeader: true },
    { key: 'status', header: data.status, cell: ({ status }) => <Badge variant={variants[status]}>{data.statuses[status]}</Badge> },
    { key: 'progress', header: data.progress, width: '12rem', cell: ({ name, progress }) => <Progress value={progress} size="sm" showValue aria-label={data.progressOf(name)} /> },
    {
      key: 'owner',
      header: data.owner,
      cell: ({ owner }) => (
        <span className={styles.owner}>
          <Avatar name={owner} size="sm" aria-hidden="true" />
          {owner}
        </span>
      )
    }
  ]

  return (
    <div className={styles.data}>
      <Table columns={columns} rows={projects} getRowKey={({ id }) => id} caption={data.caption} />
    </div>
  )
}

export default DataDemo
