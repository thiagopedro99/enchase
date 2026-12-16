export type FileUploadLabels = {
  prompt: string
  remove: (name: string) => string
  added: (names: string[]) => string
  removed: (name: string) => string
  rejectedType: (name: string) => string
  rejectedSize: (name: string, limit: string) => string
  rejectedCount: (name: string, limit: number) => string
  queued: string
  uploading: (name: string) => string
  done: string
  uploaded: (names: string[]) => string
  failed: (name: string, message?: string) => string
  failedShort: string
  retry: (name: string) => string
  retryShort: string
}

export const fileUploadEn: FileUploadLabels = {
  prompt: 'Drag files or click to choose',
  remove: (name) => `Remove ${name}`,
  added: (names) => (names.length === 1 ? `${names[0]} added.` : `${names.length} files added.`),
  removed: (name) => `${name} removed.`,
  rejectedType: (name) => `${name} was not added: this type of file is not accepted.`,
  rejectedSize: (name, limit) => `${name} was not added: it is larger than ${limit}.`,
  rejectedCount: (name, limit) => `${name} was not added: ${limit === 1 ? 'only one file is allowed' : `no more than ${limit} files are allowed`}.`,
  queued: 'Queued',
  uploading: (name) => `Uploading ${name}`,
  done: 'Uploaded',
  uploaded: (names) => (names.length === 1 ? `${names[0]} uploaded.` : `${names.length} files uploaded.`),
  failed: (name, message) => `${name} could not be uploaded.${message ? ` ${message}` : ''}`,
  failedShort: 'Upload failed',
  retry: (name) => `Try again: ${name}`,
  retryShort: 'Try again'
}

export const fileUploadLabelsFor = (localized: Partial<FileUploadLabels> | undefined, overrides: Partial<FileUploadLabels> | undefined): FileUploadLabels => ({
  ...fileUploadEn,
  ...localized,
  ...overrides
})
