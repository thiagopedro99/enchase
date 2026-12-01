export type TableColumnResizeLabels = {
  resize: string
  pick: string
}

export const tableColumnResizeEn: TableColumnResizeLabels = {
  resize: 'Resize column',
  pick: 'Click or tap where the column should end. Press Escape to cancel.'
}

export const tableColumnResizePtBR: TableColumnResizeLabels = {
  resize: 'Redimensionar coluna',
  pick: 'Clique ou toque onde a coluna deve terminar. Esc cancela.'
}

export const tableColumnResizeLabelsFor = (locale: string, overrides: Partial<TableColumnResizeLabels> | undefined): TableColumnResizeLabels => ({
  ...(locale === 'pt-BR' ? tableColumnResizePtBR : tableColumnResizeEn),
  ...overrides
})
