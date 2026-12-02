import type { SearchEntry } from './types.ts'

const familyLimit = 3

export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const wordsOf = (text: string) => plain(text).split(/[^a-z0-9]+/).filter(Boolean)

const scoreOf = (token: string, title: string, titleWords: string[], text: string): number => {
  if (title === token) return 100
  if (title.startsWith(token)) return 80
  if (titleWords.some((word) => word.startsWith(token))) return 60
  if (title.includes(token)) return 40
  if (text.includes(token)) return 10

  return 0
}

export const search = (entries: SearchEntry[], query: string, limit: number) => {
  const tokens = wordsOf(query)

  if (tokens.length === 0) return []

  return entries
    .map((entry) => {
      const title = plain(entry.title)
      const titleWords = wordsOf(entry.title)
      const text = plain(`${entry.group} ${entry.description ?? ''} ${entry.text}`)
      const scores = tokens.map((token) => scoreOf(token, title, titleWords, text))

      return { entry, score: scores.includes(0) ? 0 : scores.reduce((sum, score) => sum + score, 0) + entry.weight }
    })
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score || first.entry.title.length - second.entry.title.length || first.entry.title.localeCompare(second.entry.title))
    .map(({ entry }) => entry)
    .filter(({ family }, position, ranked) => family === undefined || ranked.slice(0, position).filter((other) => other.family === family).length < familyLimit)
    .slice(0, limit)
}
