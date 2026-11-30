import type { TimelineItem } from 'enchase/experimental/timeline'

export type Status = 'Pago' | 'Pendente' | 'Recusado' | 'Reembolsado'

export interface Order {
  id: number
  customer: string
  email: string
  status: Status
  date: string
  total: number
}

export const pageSize = 6

export const statusOptions = [
  { value: '', label: 'Todas as situações' },
  { value: 'Pago', label: 'Pago' },
  { value: 'Pendente', label: 'Pendente' },
  { value: 'Recusado', label: 'Recusado' },
  { value: 'Reembolsado', label: 'Reembolsado' }
]

export const orders: Order[] = [
  { id: 4821, customer: 'Orla Café', email: 'financeiro@orlacafe.com', status: 'Pago', date: '2026-11-27', total: 1290 },
  { id: 4820, customer: 'Tecelagem Sul', email: 'contas@tecelagemsul.com', status: 'Pago', date: '2026-11-27', total: 1290 },
  { id: 4819, customer: 'Farol Contabilidade', email: 'ola@farolcontabil.com', status: 'Pendente', date: '2026-11-26', total: 390 },
  { id: 4818, customer: 'Vértice Engenharia', email: 'compras@vertice.eng.br', status: 'Pago', date: '2026-11-26', total: 4800 },
  { id: 4817, customer: 'Estúdio Ladrilho', email: 'oi@estudioladrilho.com', status: 'Recusado', date: '2026-11-25', total: 390 },
  { id: 4816, customer: 'Mercado Aurora', email: 'adm@mercadoaurora.com', status: 'Pago', date: '2026-11-25', total: 1290 },
  { id: 4815, customer: 'Clínica Jardim', email: 'financeiro@clinicajardim.com', status: 'Reembolsado', date: '2026-11-24', total: 390 },
  { id: 4814, customer: 'Rota Logística', email: 'pagamentos@rotalog.com', status: 'Pago', date: '2026-11-24', total: 4800 },
  { id: 4813, customer: 'Ateliê Bambu', email: 'contato@ateliebambu.com', status: 'Pendente', date: '2026-11-23', total: 390 },
  { id: 4812, customer: 'Porto Seguros', email: 'fiscal@portoseg.com', status: 'Pago', date: '2026-11-22', total: 4800 },
  { id: 4811, customer: 'Oficina Central', email: 'adm@oficinacentral.com', status: 'Pago', date: '2026-11-21', total: 1290 },
  { id: 4810, customer: 'Livraria Maré', email: 'compras@livrariamare.com', status: 'Recusado', date: '2026-11-21', total: 390 },
  { id: 4809, customer: 'Granja Bela Vista', email: 'financeiro@granjabv.com', status: 'Pago', date: '2026-11-20', total: 1290 },
  { id: 4808, customer: 'Coletivo Norte', email: 'oi@coletivonorte.org', status: 'Reembolsado', date: '2026-11-19', total: 390 }
]

const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', timeZone: 'UTC' })

const outcomes: Record<Status, TimelineItem[]> = {
  Pago: [
    { value: 'pago', title: 'Pagamento aprovado', description: 'Cartão de crédito, em uma parcela.', tone: 'success' },
    { value: 'nota', title: 'Nota fiscal emitida', description: 'Enviada para o e-mail do cliente.', tone: 'success', current: true }
  ],
  Pendente: [{ value: 'pendente', title: 'Aguardando o pagamento', description: 'O boleto vence em três dias.', tone: 'warning', current: true }],
  Recusado: [{ value: 'recusado', title: 'Pagamento recusado', description: 'O banco emissor não autorizou a cobrança.', tone: 'error', current: true }],
  Reembolsado: [
    { value: 'pago', title: 'Pagamento aprovado', description: 'Cartão de crédito, em uma parcela.', tone: 'success' },
    { value: 'reembolso', title: 'Reembolso concluído', description: 'O valor volta na próxima fatura do cliente.', current: true }
  ]
}

export const historyOf = ({ date, status }: Order): TimelineItem[] => {
  const time = day.format(new Date(date))

  return [{ value: 'criado', title: 'Pedido criado', time }, ...outcomes[status].map((item) => ({ ...item, time }))]
}
