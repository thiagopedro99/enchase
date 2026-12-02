export interface SearchEntry {
  id: string
  title: string
  context: string
  text: string
  href: string
  native?: boolean
  family?: string
  weight: number
}

export interface StoryIndex {
  entries?: Record<string, { id: string; title: string; name: string; type: string }>
}
