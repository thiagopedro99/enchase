import { createElement, lazy } from 'react'

import { dictionaries } from './dictionaries.ts'
import { TextsProvider } from './site.ts'

import type { Language, PageName } from './language.ts'
import type { Loader } from './dictionaries.ts'
import type { PageProps } from './types.ts'
import type { ComponentType, LazyExoticComponent } from 'react'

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

const pages: Record<PageName, Loader<ComponentType<PageProps>>> = { home: landing, examples, theme, forms, news, suggestions }

const pageNames = Object.keys(pages) as PageName[]

const screensOf = (language: Language) => Object.fromEntries(pageNames.map((page) => [page, screen(pages[page], dictionaries[page][language])])) as Record<PageName, LazyExoticComponent<ComponentType<PageProps>>>

const byLanguage = { 'pt-BR': screensOf('pt-BR'), en: screensOf('en') }

export const screens = Object.fromEntries(pageNames.map((page) => [page, { 'pt-BR': byLanguage['pt-BR'][page], en: byLanguage.en[page] }])) as Record<PageName, Record<Language, LazyExoticComponent<ComponentType<PageProps>>>>
