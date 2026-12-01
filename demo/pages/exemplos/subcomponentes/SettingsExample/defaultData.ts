import type { TreeItem } from 'enchase/experimental/tree'

export const languages = [
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' }
]

export const frequencies = [
  { value: 'now', label: 'Na hora' },
  { value: 'daily', label: 'Um resumo por dia' },
  { value: 'weekly', label: 'Um resumo por semana' }
]

export const channels = [
  { value: 'email', label: 'E-mail' },
  { value: 'push', label: 'Notificação no navegador' },
  { value: 'sms', label: 'SMS' }
]

export const alerts = [
  { name: 'orders', label: 'Pedido novo', helperText: 'Quando um cliente fecha um pedido.', on: true },
  { name: 'failures', label: 'Pagamento recusado', helperText: 'Quando uma cobrança não passa.', on: true },
  { name: 'mentions', label: 'Menções', helperText: 'Quando alguém do time cita você.', on: false }
]

export const permissions: TreeItem[] = [
  {
    value: 'pedidos',
    label: 'Pedidos',
    children: [
      { value: 'pedidos.ver', label: 'Ver os pedidos' },
      { value: 'pedidos.criar', label: 'Criar e editar pedidos' },
      { value: 'pedidos.reembolsar', label: 'Reembolsar um pedido' }
    ]
  },
  {
    value: 'clientes',
    label: 'Clientes',
    children: [
      { value: 'clientes.ver', label: 'Ver os clientes' },
      { value: 'clientes.editar', label: 'Editar o cadastro' },
      { value: 'clientes.exportar', label: 'Exportar a lista' }
    ]
  },
  {
    value: 'financeiro',
    label: 'Financeiro (só o dono da conta)',
    disabled: true,
    children: [
      { value: 'financeiro.faturas', label: 'Ver as faturas' },
      { value: 'financeiro.plano', label: 'Mudar o plano' }
    ]
  }
]

export const grantedAtFirst = ['pedidos.ver', 'pedidos.criar', 'clientes.ver']

export const openAtFirst = ['pedidos', 'clientes']

export const countGranted = (values: string[]) => values.filter((value) => value.includes('.')).length
