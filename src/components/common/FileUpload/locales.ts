export type FileUploadLabels = {
  prompt: string
  remove: (name: string) => string
  added: (names: string[]) => string
  removed: (name: string) => string
  rejectedType: (name: string) => string
  rejectedSize: (name: string, limit: string) => string
  rejectedCount: (name: string, limit: number) => string
}

export const fileUploadEn: FileUploadLabels = {
  prompt: 'Drag files or click to choose',
  remove: (name) => `Remove ${name}`,
  added: (names) => (names.length === 1 ? `${names[0]} added.` : `${names.length} files added.`),
  removed: (name) => `${name} removed.`,
  rejectedType: (name) => `${name} was not added: this type of file is not accepted.`,
  rejectedSize: (name, limit) => `${name} was not added: it is larger than ${limit}.`,
  rejectedCount: (name, limit) => `${name} was not added: ${limit === 1 ? 'only one file is allowed' : `no more than ${limit} files are allowed`}.`
}

export const fileUploadPtBR: FileUploadLabels = {
  prompt: 'Arraste arquivos ou clique para escolher',
  remove: (name) => `Remover ${name}`,
  added: (names) => (names.length === 1 ? `${names[0]} adicionado.` : `${names.length} arquivos adicionados.`),
  removed: (name) => `${name} removido.`,
  rejectedType: (name) => `${name} não foi adicionado: este tipo de arquivo não é aceito.`,
  rejectedSize: (name, limit) => `${name} não foi adicionado: é maior que ${limit}.`,
  rejectedCount: (name, limit) => `${name} não foi adicionado: ${limit === 1 ? 'só é permitido um arquivo' : `são permitidos no máximo ${limit} arquivos`}.`
}

export const fileUploadLabelsFor = (locale: string, overrides: Partial<FileUploadLabels> | undefined): FileUploadLabels => ({
  ...(locale === 'pt-BR' ? fileUploadPtBR : fileUploadEn),
  ...overrides
})
