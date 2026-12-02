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

export const dateRangePickerLabelsFor = (localized: Partial<DateRangePickerLabels> | undefined, overrides: Partial<DateRangePickerLabels> | undefined): DateRangePickerLabels => ({
  ...dateRangePickerEn,
  ...localized,
  ...overrides
})
