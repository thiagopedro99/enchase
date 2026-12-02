import { Alert, Badge, Card, Table, useColorMode } from 'enchase'
import { contrastChecks, validateTheme } from 'enchase/theme'
import { useMemo } from 'react'

import { useTemaTexts } from '../../useTemaTexts.ts'
import { useSite } from '../../../../site.ts'
import { rowsOf } from '../../defaultData.ts'
import styles from './styles.module.css'

import type { ContrastProps } from './types.ts'
import type { ContrastRow } from '../../types.ts'
import type { TableColumn } from 'enchase'
import type { CSSProperties } from 'react'

const Contrast = ({ theme }: ContrastProps) => {
  const { resolvedMode } = useColorMode()
  const { language } = useSite()
  const { contrast } = useTemaTexts()
  const rows = useMemo(() => rowsOf(theme[resolvedMode].colors), [theme, resolvedMode])
  const issues = useMemo(() => validateTheme(theme), [theme])
  const checked = useMemo(() => contrastChecks(theme.light.colors).length + contrastChecks(theme.dark.colors).length, [theme])
  const ratio = useMemo(() => new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), [language])
  const minimum = useMemo(() => new Intl.NumberFormat(language, { maximumFractionDigits: 1 }), [language])

  const columns: TableColumn<ContrastRow>[] = [
    {
      key: 'title',
      header: contrast.columns.pair,
      rowHeader: true,
      cell: ({ id, foreground, background }) => (
        <span className={styles.pair}>
          <span className={styles.sample} style={{ '--sample-background': background, '--sample-foreground': foreground } as CSSProperties} aria-hidden="true" />
          {contrast.pairs[id]}
        </span>
      )
    },
    { key: 'ratio', header: contrast.columns.ratio, align: 'end', cell: (row) => `${ratio.format(row.ratio)}:1` },
    { key: 'minimum', header: contrast.columns.minimum, align: 'end', cell: (row) => `${minimum.format(row.minimum)}:1` },
    {
      key: 'passed',
      header: contrast.columns.result,
      cell: ({ passed }) => (
        <Badge variant={passed ? 'success' : 'error'} size="sm">
          {passed ? contrast.passed : contrast.failed}
        </Badge>
      )
    }
  ]

  return (
    <section className={styles.block} aria-labelledby="tema-contraste">
      <div className={styles.top}>
        <h2 id="tema-contraste" className={styles.heading}>
          {contrast.title}
        </h2>
        <Badge>{contrast.badge[resolvedMode]}</Badge>
      </div>

      {issues.length === 0 ? (
        <Alert variant="success" title={contrast.validTitle}>
          {contrast.valid(checked, resolvedMode)}
        </Alert>
      ) : (
        <Alert variant="warning" title={contrast.warningTitle}>
          {contrast.warning(issues.length, checked)}
        </Alert>
      )}

      <Card variant="outlined" padding="0">
        <Table className={styles.table} caption={contrast.caption} columns={columns} rows={rows} getRowKey={({ id }) => id} size="sm" />
      </Card>
    </section>
  )
}

export default Contrast
