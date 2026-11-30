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
