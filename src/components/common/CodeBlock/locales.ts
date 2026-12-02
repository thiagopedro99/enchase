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

export const codeBlockLabelsFor = (localized: Partial<CodeBlockLabels> | undefined, overrides: Partial<CodeBlockLabels> | undefined): CodeBlockLabels => ({
  ...codeBlockEn,
  ...localized,
  ...overrides
})
