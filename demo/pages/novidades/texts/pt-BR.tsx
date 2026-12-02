import { releaseTexts } from './releases.pt-BR.ts'

const ptBR = {
  name: 'Novidades',
  header: {
    title: 'O que mudou em cada versão',
    lead: 'Um resumo de cada versão para quem usa a biblioteca: o que há de novo, o que muda de comportamento e como migrar. O registro técnico, commit a commit, continua no GitHub.',
    current: 'Versão atual',
    changelog: 'Changelog técnico',
    npm: 'npm'
  },
  index: {
    label: 'Versões',
    onlyBehavior: 'Só as que mudam comportamento',
    marker: 'muda comportamento',
    legend: 'Muda comportamento'
  },
  release: {
    behavior: 'Muda comportamento',
    noBehavior: 'Sem mudança de comportamento',
    groups: { novo: 'Novo', mudou: 'Mudou', corrigido: 'Corrigido' },
    migrate: 'Como migrar',
    compare: (previous: string) => `Comparar com a ${previous}`,
    notes: (version: string) => `Notas técnicas da ${version}`
  },
  older: {
    title: (oldest: string) => `Versões anteriores à ${oldest}`,
    text: 'O histórico completo, da 0.1 em diante, está no changelog técnico.',
    open: 'Abrir o changelog'
  },
  releases: releaseTexts
}

export type NovidadesTexts = typeof ptBR

export default ptBR
