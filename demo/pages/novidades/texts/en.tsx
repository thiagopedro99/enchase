import { releaseTexts } from './releases.en.ts'

import type { NovidadesTexts } from './pt-BR.tsx'

const en: NovidadesTexts = {
  name: 'News',
  header: {
    title: 'What changed in each version',
    lead: 'A summary of each version for people who use the library: what is new, what changes behavior and how to migrate. The technical record, commit by commit, stays on GitHub.',
    current: 'Current version',
    changelog: 'Technical changelog',
    npm: 'npm'
  },
  index: {
    label: 'Versions',
    onlyBehavior: 'Only those that change behavior',
    marker: 'changes behavior',
    legend: 'Changes behavior'
  },
  release: {
    behavior: 'Changes behavior',
    noBehavior: 'No change in behavior',
    groups: { novo: 'New', mudou: 'Changed', corrigido: 'Fixed' },
    migrate: 'How to migrate',
    compare: (previous) => `Compare with ${previous}`,
    notes: (version) => `Technical notes for ${version}`
  },
  older: {
    title: (oldest) => `Versions before ${oldest}`,
    text: 'The full history, from 0.1 on, is in the technical changelog.',
    open: 'Open the changelog'
  },
  releases: releaseTexts
}

export default en
