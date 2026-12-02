import type { Language, PageName } from './language.ts'

export type Loader<Value> = () => Promise<{ default: Value }>

export const dictionaries: Record<PageName, Record<Language, Loader<unknown>>> = {
  home: { 'pt-BR': () => import('./pages/landing/texts/pt-BR.tsx'), en: () => import('./pages/landing/texts/en.tsx') },
  examples: { 'pt-BR': () => import('./pages/exemplos/texts/pt-BR.tsx'), en: () => import('./pages/exemplos/texts/en.tsx') },
  theme: { 'pt-BR': () => import('./pages/tema/texts/pt-BR.tsx'), en: () => import('./pages/tema/texts/en.tsx') },
  forms: { 'pt-BR': () => import('./pages/formularios/texts/pt-BR.tsx'), en: () => import('./pages/formularios/texts/en.tsx') },
  news: { 'pt-BR': () => import('./pages/novidades/texts/pt-BR.tsx'), en: () => import('./pages/novidades/texts/en.tsx') },
  suggestions: { 'pt-BR': () => import('./pages/sugestoes/texts/pt-BR.tsx'), en: () => import('./pages/sugestoes/texts/en.tsx') }
}
