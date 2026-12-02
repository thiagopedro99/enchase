import { docsUrl } from '../defaultData.ts'

import type { SearchEntry, StoryIndex } from './types.ts'

const base = docsUrl.endsWith('/') ? docsUrl : `${docsUrl}/`

const docsWeight = 3

const lastOf = (title: string) => title.split('/').pop() ?? title

const sectionOf = (title: string) => (title.includes('/') ? (title.split('/')[0] ?? '') : '')

export const docsEntriesOf = ({ entries = {} }: StoryIndex, group: string): SearchEntry[] =>
  Object.values(entries).map(({ id, title, name, type }) => {
    const docs = type === 'docs'
    const section = sectionOf(title)

    return {
      id: `docs-${id}`,
      title: docs ? lastOf(title) : `${lastOf(title)}: ${name}`,
      group,
      ...(docs && section ? { description: section } : {}),
      text: title,
      href: `${base}?path=/${docs ? 'docs' : 'story'}/${id}`,
      native: true,
      ...(docs ? {} : { family: title }),
      weight: docs ? docsWeight : 0
    }
  })

export const docsEntries = async (group: string): Promise<SearchEntry[]> => {
  try {
    const response = await fetch(`${base}index.json`)

    return response.ok ? docsEntriesOf((await response.json()) as StoryIndex, group) : []
  } catch {
    return []
  }
}
