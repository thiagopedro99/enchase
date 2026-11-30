import type { FileUploadRejection } from './types.ts'

export type FileUploadRules = {
  accept: string | undefined
  multiple: boolean
  maxSize: number | undefined
  maxFiles: number | undefined
}

const tokensOf = (accept: string | undefined) =>
  (accept ?? '')
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)

export const matchesAccept = (file: File, accept: string | undefined) => {
  const tokens = tokensOf(accept)

  if (tokens.length === 0) return true

  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()

  return tokens.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token)
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))

    return type === token
  })
}

export const sameFile = (first: File, second: File) => first === second || (first.name === second.name && first.size === second.size && first.type === second.type && first.lastModified === second.lastModified)

export const sameFiles = (first: File[], second: File[]) => first.length === second.length && first.every((file, index) => file === second[index])

export const screenFiles = (incoming: File[], current: File[], { accept, multiple, maxSize, maxFiles }: FileUploadRules) => {
  const rejections: FileUploadRejection[] = []
  const added: File[] = []
  let room = multiple ? (maxFiles === undefined ? Number.POSITIVE_INFINITY : Math.max(maxFiles - current.length, 0)) : 1

  for (const file of incoming) {
    if (!matchesAccept(file, accept)) rejections.push({ file, reason: 'type' })
    else if (maxSize !== undefined && file.size > maxSize) rejections.push({ file, reason: 'size' })
    else if (current.some((kept) => sameFile(kept, file)) || added.some((kept) => sameFile(kept, file))) continue
    else if (room <= 0) rejections.push({ file, reason: 'count' })
    else {
      added.push(file)
      room -= 1
    }
  }

  const next = multiple ? [...current, ...added] : added.length > 0 ? added : current

  return { next, added, rejections }
}
