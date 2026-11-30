import { EmptyState } from 'enchase/experimental/empty-state'
import { Button, ButtonLink } from 'enchase'

import { suggestUrl } from '../../../../defaultData.ts'
import styles from './styles.module.css'

import type { EmptyProps } from './types.ts'

const Empty = ({ onSuggest }: EmptyProps) => (
  <EmptyState
    className={styles.empty}
    size="sm"
    titleAs="h3"
    title="Ainda não há sugestões"
    description="Seja a primeira pessoa a sugerir. O cartão entra em Em análise e anda pelas colunas até ser lançado."
    actions={
      onSuggest ? (
        <Button size="sm" onClick={onSuggest}>
          Fazer a primeira sugestão
        </Button>
      ) : (
        <ButtonLink href={suggestUrl} target="_blank" size="sm">
          Fazer a primeira sugestão
        </ButtonLink>
      )
    }
  />
)

export default Empty
