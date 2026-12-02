export type Language = 'pt-BR' | 'en'

export type PageName = 'home' | 'examples' | 'theme' | 'forms' | 'news' | 'suggestions'

export interface Place {
  language: Language
  page: PageName
}

export const defaultLanguage: Language = 'pt-BR'

export const languages: Language[] = ['pt-BR', 'en']

export const languageStorageKey = 'enchase-site-language'

export const paths: Record<Language, Record<PageName, string>> = {
  'pt-BR': {
    home: '/',
    examples: '/exemplos',
    theme: '/tema',
    forms: '/formularios',
    news: '/novidades',
    suggestions: '/sugestoes'
  },
  en: {
    home: '/en',
    examples: '/en/examples',
    theme: '/en/theme',
    forms: '/en/forms',
    news: '/en/news',
    suggestions: '/en/suggestions'
  }
}

export const untranslated: Record<Language, PageName[]> = {
  'pt-BR': [],
  en: ['home', 'examples', 'theme', 'forms', 'news', 'suggestions']
}

const pageNames = Object.keys(paths[defaultLanguage]) as PageName[]

export const trimPath = (path: string) => path.replace(/\/+$/, '') || paths[defaultLanguage].home

export const knownPlaceOf = (pathname: string): Place | undefined => {
  const path = trimPath(pathname)

  for (const language of languages) {
    const page = pageNames.find((name) => paths[language][name] === path)

    if (page) return { language, page }
  }

  return undefined
}

export const placeOf = (pathname: string): Place => {
  const path = trimPath(pathname)
  const home = paths.en.home

  return knownPlaceOf(path) ?? { language: path === home || path.startsWith(`${home}/`) ? 'en' : defaultLanguage, page: 'home' }
}

export const otherLanguage = (language: Language): Language => (language === 'en' ? 'pt-BR' : 'en')

export const preferredLanguage = (tags: readonly string[]): Language => (tags.some((tag) => tag.toLowerCase().startsWith('pt')) || tags.length === 0 ? 'pt-BR' : 'en')
