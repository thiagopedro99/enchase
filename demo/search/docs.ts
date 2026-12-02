import { docsUrl } from '../defaultData.ts'

import type { SearchEntry, StoryIndex } from './types.ts'

const base = docsUrl.endsWith('/') ? docsUrl : `${docsUrl}/`

const docsWeight = 3

const lastOf = (title: string) => title.split('/').pop() ?? title

export const docsEntriesOf = ({ entries = {} }: StoryIndex, context: string): SearchEntry[] =>
  Object.values(entries).map(({ id, title, name, type }) => {
    const docs = type === 'docs'

    return {
      id: `docs-${id}`,
      title: docs ? lastOf(title) : `${lastOf(title)}: ${name}`,
      context,
      text: title,
      href: `${base}?path=/${docs ? 'docs' : 'story'}/${id}`,
      native: true,
      ...(docs ? {} : { family: title }),
      weight: docs ? docsWeight : 0
    }
  })

export const docsEntries = async (context: string): Promise<SearchEntry[]> => {
  try {
    const response = await fetch(`${base}index.json`)

    return response.ok ? docsEntriesOf((await response.json()) as StoryIndex, context) : []
  } catch {
    return []
  }
}
