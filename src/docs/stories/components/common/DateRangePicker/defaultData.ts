export const defaultFullWidth = false

export const defaultOpen = false

export const minDate = '2026-10-05'

export const maxDate = '2026-10-25'

export const tripRange = { start: '2026-10-12', end: '2026-10-16' }

export const isWeekend = (date: string) => {
  const weekday = new Date(`${date}T12:00:00`).getDay()

  return weekday === 0 || weekday === 6
}

export const thisWeek = { start: '2026-10-26', end: '2026-11-01' }

export const spanishLabels = {
  startDate: 'Fecha de inicio',
  endDate: 'Fecha de fin',
  chooseRange: 'Elegir un período',
  rangeSelected: (start: string, end: string) => `Período seleccionado: de ${start} a ${end}.`
}
