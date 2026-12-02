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
  home: { 'pt-BR': screen(landing, () => import('./pages/landing/texts/pt-BR.tsx')), en: screen(landing, () => import('./pages/landing/texts/en.tsx')) },
  examples: { 'pt-BR': screen(examples, () => import('./pages/exemplos/texts/pt-BR.tsx')), en: screen(examples, () => import('./pages/exemplos/texts/en.tsx')) },
  theme: { 'pt-BR': screen(theme, () => import('./pages/tema/texts/pt-BR.tsx')), en: screen(theme, () => import('./pages/tema/texts/en.tsx')) },
  forms: { 'pt-BR': screen(forms, () => import('./pages/formularios/texts/pt-BR.tsx')), en: screen(forms, () => import('./pages/formularios/texts/en.tsx')) },
  news: { 'pt-BR': screen(news, () => import('./pages/novidades/texts/pt-BR.tsx')), en: screen(news, () => import('./pages/novidades/texts/en.tsx')) },
  suggestions: { 'pt-BR': screen(suggestions, () => import('./pages/sugestoes/texts/pt-BR.tsx')), en: screen(suggestions, () => import('./pages/sugestoes/texts/en.tsx')) }
}
