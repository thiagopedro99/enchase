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
