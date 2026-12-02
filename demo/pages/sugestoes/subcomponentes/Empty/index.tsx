import { EmptyState } from 'enchase/experimental/empty-state'
import { Button, ButtonLink } from 'enchase'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { suggestUrl } from '../../../../defaultData.ts'
import styles from './styles.module.css'

import type { EmptyProps } from './types.ts'

const Empty = ({ onSuggest }: EmptyProps) => {
  const { empty } = useSugestoesTexts()

  return (
    <EmptyState
      className={styles.empty}
      size="sm"
      titleAs="h3"
      title={empty.title}
      description={empty.text}
      actions={
        onSuggest ? (
          <Button size="sm" onClick={onSuggest}>
            {empty.first}
          </Button>
        ) : (
          <ButtonLink href={suggestUrl} target="_blank" size="sm">
            {empty.first}
          </ButtonLink>
        )
      }
    />
  )
}

export default Empty
