import { Button, ButtonLink, Input, Select } from 'enchase'
import { PlusIcon } from 'enchase/icons'

import { useSugestoesTexts } from '../../useSugestoesTexts.ts'
import { kindFilters, sorts } from '../../defaultData.ts'
import { suggestUrl } from '../../../../defaultData.ts'
import styles from './styles.module.css'

import type { KindFilter, Sort } from '../../types.ts'
import type { ToolbarProps } from './types.ts'

const Toolbar = ({ filters, total, onFiltersChange, onSuggest }: ToolbarProps) => {
  const { toolbar, kinds, sorts: sortTexts } = useSugestoesTexts()
  const kindOptions = kindFilters.map((value) => ({ value, label: value === 'todos' ? toolbar.allKinds : kinds[value] }))
  const sortOptions = sorts.map((value) => ({ value, label: sortTexts[value] }))

  return (
    <div className={styles.toolbar}>
      <Input type="search" label={toolbar.search} placeholder={toolbar.placeholder} value={filters.query} onChange={({ target }) => onFiltersChange({ ...filters, query: target.value })} wrapperClassName={styles.search} />
      <Select label={toolbar.kind} options={kindOptions} value={filters.kind} onChange={({ target }) => onFiltersChange({ ...filters, kind: target.value as KindFilter })} wrapperClassName={styles.select} fullWidth />
      <Select label={toolbar.sort} options={sortOptions} value={filters.sort} onChange={({ target }) => onFiltersChange({ ...filters, sort: target.value as Sort })} wrapperClassName={styles.select} fullWidth />
      <p className={styles.total} role="status">
        {toolbar.total(total)}
      </p>
      {onSuggest ? (
        <Button size="lg" className={styles.suggest} onClick={onSuggest}>
          <PlusIcon size={18} />
          {toolbar.suggest}
        </Button>
      ) : (
        <ButtonLink href={suggestUrl} target="_blank" size="lg" className={styles.suggest}>
          {toolbar.suggestOnGithub}
        </ButtonLink>
      )}
    </div>
  )
}

export default Toolbar
