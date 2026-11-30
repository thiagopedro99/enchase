export type Period = '7d' | '30d' | '90d'

export interface Metric {
  label: string
  value: string
  change: string
  good: boolean
}

export interface Goal {
  label: string
  value: number
}

export interface Order {
  id: string
  customer: string
  plan: string
  status: 'Pago' | 'Pendente' | 'Recusado'
  total: string
}

export interface Event {
  who: string
  what: string
  when: string
}

export const periods: { value: Period; label: string }[] = [
  { value: '7d', label: '7 dias' },
  { value: '30d', label: '30 dias' },
  { value: '90d', label: '90 dias' }
]

export const metrics: Record<Period, Metric[]> = {
  '7d': [
    { label: 'Receita', value: 'R$ 18.420', change: '+4,1%', good: true },
    { label: 'Assinaturas novas', value: '37', change: '+12%', good: true },
    { label: 'Cancelamentos', value: '5', change: '+2', good: false },
    { label: 'Tempo de resposta', value: '2h 14min', change: '-18min', good: true }
  ],
  '30d': [
    { label: 'Receita', value: 'R$ 76.930', change: '+9,8%', good: true },
    { label: 'Assinaturas novas', value: '164', change: '+21%', good: true },
    { label: 'Cancelamentos', value: '19', change: '-3', good: true },
    { label: 'Tempo de resposta', value: '2h 41min', change: '+9min', good: false }
  ],
  '90d': [
    { label: 'Receita', value: 'R$ 214.600', change: '+15,2%', good: true },
    { label: 'Assinaturas novas', value: '452', change: '+18%', good: true },
    { label: 'Cancelamentos', value: '61', change: '+7', good: false },
    { label: 'Tempo de resposta', value: '2h 52min', change: '-4min', good: true }
  ]
}

export const goals: Record<Period, Goal[]> = {
  '7d': [
    { label: 'Receita do trimestre', value: 62 },
    { label: 'Contas ativadas', value: 48 },
    { label: 'Chamados resolvidos no prazo', value: 91 }
  ],
  '30d': [
    { label: 'Receita do trimestre', value: 71 },
    { label: 'Contas ativadas', value: 57 },
    { label: 'Chamados resolvidos no prazo', value: 88 }
  ],
  '90d': [
    { label: 'Receita do trimestre', value: 96 },
    { label: 'Contas ativadas', value: 83 },
    { label: 'Chamados resolvidos no prazo', value: 86 }
  ]
}

export const events: Event[] = [
  { who: 'Marina Lopes', what: 'aprovou o orçamento da Orla Café', when: 'há 12 min' },
  { who: 'Rafael Nunes', what: 'migrou a Tecelagem Sul para o plano Equipe', when: 'há 1 h' },
  { who: 'Bianca Reis', what: 'reabriu o chamado de cobrança da Farol', when: 'há 3 h' },
  { who: 'Diego Prado', what: 'convidou 4 pessoas para a conta Vértice', when: 'ontem' }
]

export const orders: Order[] = [
  { id: '#4821', customer: 'Orla Café', plan: 'Equipe', status: 'Pago', total: 'R$ 1.290,00' },
  { id: '#4820', customer: 'Tecelagem Sul', plan: 'Equipe', status: 'Pago', total: 'R$ 1.290,00' },
  { id: '#4819', customer: 'Farol Contabilidade', plan: 'Inicial', status: 'Pendente', total: 'R$ 390,00' },
  { id: '#4818', customer: 'Vértice Engenharia', plan: 'Empresa', status: 'Pago', total: 'R$ 4.800,00' },
  { id: '#4817', customer: 'Estúdio Ladrilho', plan: 'Inicial', status: 'Recusado', total: 'R$ 390,00' }
]
