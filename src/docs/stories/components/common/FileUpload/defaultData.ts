export const defaultMultiple = false

export const defaultFullWidth = false

export const defaultHideList = false

export const imageTypes = 'image/*,.pdf'

export const twoMegabytes = 2_000_000

export const sampleFile = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type })

export const sampleFiles = () => [sampleFile('budget-2026.pdf', 1_250_000, 'application/pdf'), sampleFile('cover.png', 84_000, 'image/png')]

export const longNamedFile = () => sampleFile('quarterly-report-of-the-board-of-directors-with-the-final-numbers-and-the-signatures.pdf', 640_000, 'application/pdf')

export const spanishLabels = {
  prompt: 'Suelta los archivos o haz clic para elegir',
  remove: (name: string) => `Quitar ${name}`,
  added: (names: string[]) => (names.length === 1 ? `Se añadió ${names[0]}.` : `Se añadieron ${names.length} archivos.`),
  removed: (name: string) => `Se quitó ${name}.`,
  rejectedType: (name: string) => `No se añadió ${name}: este tipo de archivo no se acepta.`,
  rejectedSize: (name: string, limit: string) => `No se añadió ${name}: pesa más de ${limit}.`,
  rejectedCount: (name: string, limit: number) => `No se añadió ${name}: el máximo es ${limit}.`
}

export const reasonText = { type: 'is not an accepted type', size: 'is too large', count: 'is over the limit of files' } as const
