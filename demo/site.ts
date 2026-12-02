import { createContext, useContext } from 'react'

import type { Language, PageName } from './language.ts'
import type { SiteTexts } from './texts/pt-BR.ts'

export interface Site {
  language: Language
  page: PageName
  texts: SiteTexts
  paths: Record<PageName, string>
  translated: boolean
  other: { language: Language; name: string; href: string }
}

const SiteContext = createContext<Site | undefined>(undefined)

const TextsContext = createContext<unknown>(undefined)

export const SiteProvider = SiteContext.Provider

export const TextsProvider = TextsContext.Provider

export const useSite = () => {
  const site = useContext(SiteContext)

  if (!site) throw new Error('useSite needs a SiteProvider above it')

  return site
}

export const useTexts = <Texts>() => {
  const texts = useContext(TextsContext)

  if (texts === undefined) throw new Error('useTexts needs a TextsProvider above it')

  return texts as Texts
}
