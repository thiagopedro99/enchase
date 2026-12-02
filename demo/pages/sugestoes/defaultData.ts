import type { Filters, Kind, KindFilter, Sort, Status, StepId } from './types.ts'

export const statuses: Status[] = ['analise', 'backlog', 'desenvolvimento', 'lancado', 'recusado']

export const kinds: Kind[] = ['componente', 'melhoria', 'correcao']

export const kindFilters: KindFilter[] = ['todos', ...kinds]

export const sorts: Sort[] = ['votos', 'recentes']

export const defaultFilters: Filters = {
  query: '',
  kind: 'todos',
  sort: 'votos'
}

export const steps: { id: StepId; icon?: 'vote' | 'comment' }[] = [{ id: 'send' }, { id: 'vote', icon: 'vote' }, { id: 'comment', icon: 'comment' }, { id: 'follow' }]

export const votable: Status[] = ['analise', 'backlog', 'desenvolvimento']

export const intentKey = 'enchase-suggest-intent'

export const draftKey = 'enchase-suggest-draft'

export const issueParameter = 'issue'
