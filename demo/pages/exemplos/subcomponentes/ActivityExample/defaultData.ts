export type Area = 'Acesso' | 'Pedidos' | 'Cobrança' | 'Equipe'

export interface Activity {
  id: number
  time: string
  person: string
  area: Area
  action: string
  detail: string
  origin: string
}

export const total = 10000

export const tableHeight = '30rem'

export const areaOptions = [
  { value: '', label: 'Todas as áreas' },
  { value: 'Acesso', label: 'Acesso' },
  { value: 'Pedidos', label: 'Pedidos' },
  { value: 'Cobrança', label: 'Cobrança' },
  { value: 'Equipe', label: 'Equipe' }
]

const people = ['Ana Ribeiro', 'Bruno Tavares', 'Carla Nogueira', 'Diego Sampaio', 'Elisa Prado', 'Fábio Queiroz', 'Helena Duarte', 'Ivo Marques', 'Joana Leal']

const origins = ['São Paulo, Chrome no Windows', 'Recife, Safari no iPhone', 'Curitiba, Firefox no Linux', 'Belo Horizonte, Chrome no Android', 'Porto Alegre, Edge no Windows']

const happenings: { area: Area; action: string; detail: string }[] = [
  { area: 'Acesso', action: 'Entrou na conta', detail: 'Entrada com senha e código do aplicativo autenticador.' },
  { area: 'Pedidos', action: 'Exportou a lista de pedidos', detail: 'Arquivo com os pedidos do mês, filtrados por situação.' },
  { area: 'Cobrança', action: 'Emitiu uma nota fiscal', detail: 'Nota enviada para o e-mail financeiro do cliente.' },
  { area: 'Acesso', action: 'Trocou a senha', detail: 'As outras sessões abertas foram encerradas.' },
  { area: 'Pedidos', action: 'Reembolsou um pedido', detail: 'O valor volta na próxima fatura do cliente. O motivo informado foi a entrega fora do prazo combinado.' },
  { area: 'Equipe', action: 'Convidou uma pessoa', detail: 'Convite enviado com o papel de leitura, válido por sete dias.' },
  { area: 'Cobrança', action: 'Atualizou o cartão da assinatura', detail: 'A próxima cobrança já usa o cartão novo.' },
  { area: 'Pedidos', action: 'Alterou o endereço de entrega', detail: 'Endereço trocado antes do envio, sem custo de frete a mais.' },
  { area: 'Equipe', action: 'Mudou o papel de uma pessoa', detail: 'De leitura para edição, a pedido de quem administra a conta.' },
  { area: 'Acesso', action: 'Saiu da conta', detail: 'Sessão encerrada por quem estava usando.' },
  { area: 'Cobrança', action: 'Baixou o extrato do mês', detail: 'Extrato com todas as cobranças e os reembolsos do período.' }
]

const newest = Date.UTC(2026, 10, 30, 18, 0)

const pick = <Item>(list: Item[], position: number) => list[position % list.length] as Item

export const activities: Activity[] = Array.from({ length: total }, (_, index) => ({
  id: total - index,
  time: new Date(newest - index * 173000 - (index % 7) * 29000).toISOString(),
  person: pick(people, index * 5 + Math.floor(index / 17)),
  origin: pick(origins, index * 3 + Math.floor(index / 23)),
  ...pick(happenings, index * 7 + Math.floor(index / 11))
}))
