import { anchorOf, releases } from '../pages/novidades/defaultData.ts'
import { exampleParameter } from '../pages/exemplos/defaultData.ts'
import { dictionaries } from '../dictionaries.ts'

import type { FormulariosTexts } from '../pages/formularios/texts/pt-BR.tsx'
import type { NovidadesTexts } from '../pages/novidades/texts/pt-BR.tsx'
import type { SugestoesTexts } from '../pages/sugestoes/texts/pt-BR.tsx'
import type { ExemplosTexts } from '../pages/exemplos/texts/pt-BR.tsx'
import type { LandingTexts } from '../pages/landing/texts/pt-BR.tsx'
import type { TemaTexts } from '../pages/tema/texts/pt-BR.tsx'
import type { Language, PageName } from '../language.ts'
import type { SiteTexts } from '../texts/pt-BR.ts'
import type { SearchEntry } from './types.ts'

const pageWeight = 6

const partWeight = 4

const load = async <Texts>(page: PageName, language: Language) => (await dictionaries[page][language]()).default as Texts

const titled = (value: unknown): value is { title: string; text: string } => typeof value === 'object' && value !== null && 'title' in value && 'text' in value && typeof value.title === 'string' && typeof value.text === 'string'

export const siteEntries = async (language: Language, paths: Record<PageName, string>, { navigation, search }: SiteTexts): Promise<SearchEntry[]> => {
  const [landing, examples, theme, forms, news, suggestions] = await Promise.all([
    load<LandingTexts>('home', language),
    load<ExemplosTexts>('examples', language),
    load<TemaTexts>('theme', language),
    load<FormulariosTexts>('forms', language),
    load<NovidadesTexts>('news', language),
    load<SugestoesTexts>('suggestions', language)
  ])

  const page = (name: PageName, text: string): SearchEntry => ({ id: `page-${name}`, title: navigation[name], group: search.site, text, href: paths[name], weight: pageWeight })

  const part = (id: string, name: PageName, title: string, text: string, suffix: string): SearchEntry => ({ id, title, group: search.site, description: navigation[name], text, href: `${paths[name]}${suffix}`, weight: partWeight })

  const release = (id: string, title: string, text: string, suffix: string): SearchEntry => ({ id, title, group: navigation.news, text, href: `${paths.news}${suffix}`, weight: partWeight })

  return [
    page('home', landing.hero.lead),
    part('home-features', 'home', landing.bento.title, landing.bento.lead, '#recursos'),
    ...Object.entries(landing.bento).flatMap(([key, cell]) => (titled(cell) ? [part(`home-feature-${key}`, 'home', cell.title, cell.text, '#recursos')] : [])),
    part('home-playground', 'home', landing.playground.title, landing.playground.lead, '#playground'),
    part('home-steps', 'home', landing.steps.title, landing.steps.lead, '#codigo'),
    ...landing.steps.items.map(({ id, title, text }) => part(`home-step-${id}`, 'home', title, text, '#codigo')),
    ...landing.faq.items.map(({ value, title }) => part(`home-question-${value}`, 'home', typeof title === 'string' ? title : '', '', '#faq')),
    page('examples', `${examples.header.title} ${examples.header.lead}`),
    ...Object.entries(examples.examples).map(([id, { title, summary }]) => part(`example-${id}`, 'examples', title, summary, `?${exampleParameter}=${id}`)),
    page('theme', `${theme.header.title} ${theme.header.lead} ${theme.contrast.title} ${theme.output.fileTitle} ${theme.output.linkTitle}`),
    page('forms', `${forms.header.title} ${forms.header.lead}`),
    part('forms-field', 'forms', forms.field.title, '', '#formularios-campo'),
    part('forms-plain', 'forms', forms.plain.title, '', '#formularios-envio'),
    part('forms-server', 'forms', forms.server.title, '', '#formularios-servidor'),
    part('forms-library', 'forms', forms.library.title, 'react-hook-form zod register Controller', '#formularios-biblioteca'),
    page('news', `${news.header.title} ${news.header.lead}`),
    ...releases.map(({ version }) => {
      const { title, summary, groups } = news.releases[version]

      return release(`news-${version}`, `${version}: ${title}`, `${summary} ${Object.values(groups).flat().join(' ')}`, `#${anchorOf(version)}`)
    }),
    page('suggestions', `${suggestions.header.title} ${suggestions.header.lead}`)
  ].filter(({ title }) => title !== '')
}
