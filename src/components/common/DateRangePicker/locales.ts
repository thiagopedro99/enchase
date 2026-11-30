export type DateRangePickerLabels = {
  startDate: string
  endDate: string
  chooseRange: string
  rangeSelected: (start: string, end: string) => string
}

export const dateRangePickerEn: DateRangePickerLabels = {
  startDate: 'Start date',
  endDate: 'End date',
  chooseRange: 'Choose date range',
  rangeSelected: (start, end) => `Date range selected: from ${start} to ${end}.`
}

export const dateRangePickerPtBR: DateRangePickerLabels = {
  startDate: 'Data inicial',
  endDate: 'Data final',
  chooseRange: 'Escolher período',
  rangeSelected: (start, end) => `Período selecionado: de ${start} a ${end}.`
}

export const dateRangePickerLabelsFor = (locale: string, overrides: Partial<DateRangePickerLabels> | undefined): DateRangePickerLabels => ({
  ...(locale === 'pt-BR' ? dateRangePickerPtBR : dateRangePickerEn),
  ...overrides
})
