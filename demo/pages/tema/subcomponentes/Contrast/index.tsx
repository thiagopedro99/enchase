import { Alert, Badge, Card, Table, useColorMode } from 'enchase'
import { contrastChecks, validateTheme } from 'enchase/theme'
import { useMemo } from 'react'

import { modeLabels, rowsOf } from '../../defaultData.ts'
import styles from './styles.module.css'

import type { ContrastProps } from './types.ts'
import type { ContrastRow } from '../../types.ts'
import type { TableColumn } from 'enchase'
import type { CSSProperties } from 'react'

const ratio = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const minimum = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

const columns: TableColumn<ContrastRow>[] = [
  {
    key: 'title',
    header: 'Par de cores',
    rowHeader: true,
    cell: ({ title, foreground, background }) => (
      <span className={styles.pair}>
        <span className={styles.sample} style={{ '--sample-background': background, '--sample-foreground': foreground } as CSSProperties} aria-hidden="true" />
        {title}
      </span>
    )
  },
  { key: 'ratio', header: 'Razão', align: 'end', cell: (row) => `${ratio.format(row.ratio)}:1` },
  { key: 'minimum', header: 'Mínimo', align: 'end', cell: (row) => `${minimum.format(row.minimum)}:1` },
  {
    key: 'passed',
    header: 'Resultado',
    cell: ({ passed }) => (
      <Badge variant={passed ? 'success' : 'error'} size="sm">
        {passed ? 'Aprovado' : 'Reprovado'}
      </Badge>
    )
  }
]

const Contrast = ({ theme }: ContrastProps) => {
  const { resolvedMode } = useColorMode()
  const rows = useMemo(() => rowsOf(theme[resolvedMode].colors), [theme, resolvedMode])
  const issues = useMemo(() => validateTheme(theme), [theme])
  const checked = useMemo(() => contrastChecks(theme.light.colors).length + contrastChecks(theme.dark.colors).length, [theme])

  return (
    <section className={styles.block} aria-labelledby="tema-contraste">
      <div className={styles.top}>
        <h2 id="tema-contraste" className={styles.heading}>
          Contraste
        </h2>
        <Badge>Modo {modeLabels[resolvedMode]}</Badge>
      </div>

      {issues.length === 0 ? (
        <Alert variant="success" title="Tema validado">
          Os {checked} pares de cores que a biblioteca confere passam do mínimo, somando o modo claro e o escuro. A tabela mostra os principais, no modo {modeLabels[resolvedMode]}.
        </Alert>
      ) : (
        <Alert variant="warning" title="Contraste a revisar">
          {issues.length === 1 ? '1 par de cores fica' : `${issues.length} pares de cores ficam`} abaixo do mínimo, de {checked} conferidos nos dois modos.
        </Alert>
      )}

      <Card variant="outlined" padding="0">
        <Table className={styles.table} caption="Principais pares de cores" columns={columns} rows={rows} getRowKey={({ title }) => title} size="sm" />
      </Card>
    </section>
  )
}

export default Contrast
