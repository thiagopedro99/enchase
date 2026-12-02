export interface SearchEntry {
  id: string
  title: string
  group: string
  description?: string
  text: string
  href: string
  native?: boolean
  family?: string
  weight: number
}

export interface StoryIndex {
  entries?: Record<string, { id: string; title: string; name: string; type: string }>
}
