export type CodeBlockLabels = {
  code: string
  copy: string
  copied: string
  failed: string
}

export const codeBlockEn: CodeBlockLabels = {
  code: 'Code',
  copy: 'Copy code',
  copied: 'Code copied',
  failed: 'Could not copy'
}

export const codeBlockPtBR: CodeBlockLabels = {
  code: 'Código',
  copy: 'Copiar código',
  copied: 'Código copiado',
  failed: 'Não foi possível copiar'
}

export const codeBlockLabelsFor = (locale: string, overrides: Partial<CodeBlockLabels> | undefined): CodeBlockLabels => ({
  ...(locale === 'pt-BR' ? codeBlockPtBR : codeBlockEn),
  ...overrides
})
