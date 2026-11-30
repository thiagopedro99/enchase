export const defaultCopy = true

export const defaultShowLineNumbers = false

export const defaultWrap = false

export const tokenKinds = [
  { kind: 'keyword', hook: '--enchase-code-block-token-keyword-color', fallback: '--enchase-color-primary', example: 'const, return, import' },
  { kind: 'string', hook: '--enchase-code-block-token-string-color', fallback: '--enchase-color-success', example: "'total'" },
  { kind: 'comment', hook: '--enchase-code-block-token-comment-color', fallback: '--enchase-color-text-secondary', example: '// a note' },
  { kind: 'number', hook: '--enchase-code-block-token-number-color', fallback: '--enchase-color-warning', example: '42, 0.5' },
  { kind: 'function', hook: '--enchase-code-block-token-function-color', fallback: '--enchase-color-info', example: 'reduce, log' },
  { kind: 'variable', hook: '--enchase-code-block-token-variable-color', fallback: '--enchase-color-error', example: 'items, total' },
  { kind: 'punctuation', hook: '--enchase-code-block-token-punctuation-color', fallback: '--enchase-color-text-secondary', example: '( ) . , =' }
] as const

export type TokenKind = (typeof tokenKinds)[number]['kind']

export const sampleCode = "// add up the cart\nconst total = items.reduce((sum, item) => sum + item.price, 0)\nconsole.log('total', total)"

export const sampleTokens: [TokenKind | null, string][] = [
  ['comment', '// add up the cart'],
  [null, '\n'],
  ['keyword', 'const'],
  [null, ' '],
  ['variable', 'total'],
  [null, ' '],
  ['punctuation', '='],
  [null, ' '],
  ['variable', 'items'],
  ['punctuation', '.'],
  ['function', 'reduce'],
  ['punctuation', '(('],
  [null, 'sum, item'],
  ['punctuation', ')'],
  [null, ' '],
  ['keyword', '=>'],
  [null, ' sum '],
  ['punctuation', '+'],
  [null, ' item.price'],
  ['punctuation', ','],
  [null, ' '],
  ['number', '0'],
  ['punctuation', ')'],
  [null, '\n'],
  ['variable', 'console'],
  ['punctuation', '.'],
  ['function', 'log'],
  ['punctuation', '('],
  ['string', "'total'"],
  ['punctuation', ','],
  [null, ' total'],
  ['punctuation', ')']
]

export const longLine = "const message = 'This line is long on purpose, so that it does not fit in a narrow box and has to scroll or to wrap, depending on the wrap prop.'"

export const longCode = `${sampleCode}\n${longLine}`

export const manyLines = Array.from({ length: 40 }, (_, index) => `const line${index + 1} = ${index + 1}`).join('\n')

export const shellCode = 'npm install enchase\nnpm run build'

export const spanishLabels = {
  code: 'Código',
  copy: 'Copiar el código',
  copied: 'Código copiado',
  failed: 'No se pudo copiar'
}
