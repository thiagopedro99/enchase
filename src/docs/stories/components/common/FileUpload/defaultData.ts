import type { FileUploadItemState } from 'enchase/experimental/file-upload'

export const defaultMultiple = false

export const defaultFullWidth = false

export const defaultHideList = false

export const imageTypes = 'image/*,.pdf'

export const twoMegabytes = 2_000_000

export const sampleFile = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type })

export const sampleFiles = () => [sampleFile('budget-2026.pdf', 1_250_000, 'application/pdf'), sampleFile('cover.png', 84_000, 'image/png')]

export const longNamedFile = () => sampleFile('quarterly-report-of-the-board-of-directors-with-the-final-numbers-and-the-signatures.pdf', 640_000, 'application/pdf')

export const uploadLimit = 5

export const flakyName = 'contract-signed.pdf'

export const uploadStep = 25

export const uploadTick = 300

export type UploadRun = { files: File[]; states: Record<string, FileUploadItemState>; retried: boolean; moved: number }

export const uploadFiles = () => [sampleFile('budget-2026.pdf', 1_250_000, 'application/pdf'), sampleFile(flakyName, 640_000, 'application/pdf'), sampleFile('cover.png', 84_000, 'image/png'), sampleFile('team-photo.jpg', 2_400_000, 'image/jpeg')]

export const startRun = (): UploadRun => {
  const files = uploadFiles()

  return { files, states: { [(files[0] as File).name]: { status: 'uploading', progress: 0 } }, retried: false, moved: 0 }
}

export const statusOf = (run: UploadRun, file: File) => run.states[file.name]?.status ?? 'queued'

export const stateOf = (run: UploadRun, file: File): FileUploadItemState => run.states[file.name] ?? { status: 'queued' }

const withState = (run: UploadRun, file: File, state: FileUploadItemState): UploadRun => ({ ...run, states: { ...run.states, [file.name]: state } })

export const tick = (run: UploadRun): UploadRun => {
  const current = run.files.find((file) => statusOf(run, file) === 'uploading')

  if (current) {
    const progress = (stateOf(run, current).progress ?? 0) + uploadStep

    if (current.name === flakyName && !run.retried && progress >= 50) return withState(run, current, { status: 'error', message: 'The connection dropped at 50%' })

    return withState(run, current, progress >= 100 ? { status: 'done' } : { status: 'uploading', progress })
  }

  if (run.files.some((file) => statusOf(run, file) === 'error')) return run

  const next = run.files.find((file) => statusOf(run, file) === 'queued')

  return next ? withState(run, next, { status: 'uploading', progress: 0 }) : run
}

export const retryFile = (run: UploadRun, file: File): UploadRun => ({ ...withState(run, file, { status: 'uploading', progress: 0 }), retried: true })

export const clearFinished = (run: UploadRun): UploadRun => {
  const kept = run.files.filter((file) => statusOf(run, file) !== 'done')

  return { ...run, files: kept, moved: run.moved + run.files.length - kept.length }
}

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
