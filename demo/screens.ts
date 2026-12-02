import { createElement, lazy } from 'react'

import { TextsProvider } from './site.ts'

import type { Language, PageName } from './language.ts'
import type { PageProps } from './types.ts'
import type { ComponentType, LazyExoticComponent } from 'react'

type Loader<Value> = () => Promise<{ default: Value }>

const none: Loader<unknown> = () => Promise.resolve({ default: null })

const screen = (page: Loader<ComponentType<PageProps>>, texts: Loader<unknown>) =>
  lazy(async () => {
    const [{ default: Page }, { default: value }] = await Promise.all([page(), texts()])

    return { default: (props: PageProps) => createElement(TextsProvider, { value }, createElement(Page, props)) }
  })

const landing = () => import('./pages/landing/index.tsx')

const examples = () => import('./pages/exemplos/index.tsx')

const theme = () => import('./pages/tema/index.tsx')

const forms = () => import('./pages/formularios/index.tsx')

const news = () => import('./pages/novidades/index.tsx')

const suggestions = () => import('./pages/sugestoes/index.tsx')

export const screens: Record<PageName, Record<Language, LazyExoticComponent<ComponentType<PageProps>>>> = {
  home: { 'pt-BR': screen(landing, none), en: screen(landing, none) },
  examples: { 'pt-BR': screen(examples, () => import('./pages/exemplos/texts/pt-BR.tsx')), en: screen(examples, () => import('./pages/exemplos/texts/en.tsx')) },
  theme: { 'pt-BR': screen(theme, none), en: screen(theme, none) },
  forms: { 'pt-BR': screen(forms, () => import('./pages/formularios/texts/pt-BR.tsx')), en: screen(forms, () => import('./pages/formularios/texts/en.tsx')) },
  news: { 'pt-BR': screen(news, none), en: screen(news, none) },
  suggestions: { 'pt-BR': screen(suggestions, none), en: screen(suggestions, none) }
}
