export type TableColumnResizeLabels = {
  resize: string
  pick: string
}

export const tableColumnResizeEn: TableColumnResizeLabels = {
  resize: 'Resize column',
  pick: 'Click or tap where the column should end. Press Escape to cancel.'
}

export const tableColumnResizeLabelsFor = (localized: Partial<TableColumnResizeLabels> | undefined, overrides: Partial<TableColumnResizeLabels> | undefined): TableColumnResizeLabels => ({
  ...tableColumnResizeEn,
  ...localized,
  ...overrides
})
