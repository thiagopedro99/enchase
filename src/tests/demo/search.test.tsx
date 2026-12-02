import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { renderSite } from './renderSite.tsx'

import { releases } from '@demo/pages/novidades/defaultData.ts'
import { docsEntriesOf } from '@demo/search/docs.ts'
import { siteEntries } from '@demo/search/site.ts'
import { search } from '@demo/search/match.ts'
import { ptBR } from '@demo/texts/pt-BR.ts'
import { paths } from '@demo/language.ts'
import { en } from '@demo/texts/en.ts'
import Search from '@demo/components/Search/index.tsx'

import type { SearchEntry } from '@demo/search/types.ts'
import type { Language } from '@demo/language.ts'

const entry = (title: string, more: Partial<SearchEntry> = {}): SearchEntry => ({ id: title, title, context: '', text: '', href: `/${title}`, weight: 0, ...more })

const titles = (entries: SearchEntry[]) => entries.map(({ title }) => title)

const stories = {
  entries: {
    'components-table--docs': { id: 'components-table--docs', title: 'Components/Table', name: 'Docs', type: 'docs' },
    'components-table--sortable': { id: 'components-table--sortable', title: 'Components/Table', name: 'Sortable', type: 'story' },
    'components-table--striped': { id: 'components-table--striped', title: 'Components/Table', name: 'Striped', type: 'story' },
    'components-table--bordered': { id: 'components-table--bordered', title: 'Components/Table', name: 'Bordered', type: 'story' },
    'components-table--small': { id: 'components-table--small', title: 'Components/Table', name: 'Small', type: 'story' },
    'system-forms-guide--docs': { id: 'system-forms-guide--docs', title: 'System/Forms guide', name: 'Docs', type: 'docs' }
  }
}

const visit = (address: string) => window.history.replaceState(null, '', address)

const renderSearch = (language: Language = 'pt-BR') => renderSite(<Search />, { language, page: 'home', toasts: true })

const optionsShown = () => screen.getAllByRole('option').map((option) => option.textContent)

const field = () => within(screen.getByRole('dialog')).getByRole('combobox')

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify(stories), { status: 200 })))
  )
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  visit('/')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Ranking of the search', () => {
  const entries = [entry('Tabela com filtros', { context: 'Exemplos' }), entry('Table', { weight: 3 }), entry('Timeline'), entry('Formulários', { text: 'validação com tabela de campos' }), entry('Configurações')]

  it('finds nothing for an empty query', () => {
    expect(search(entries, '  ', 10)).toEqual([])
  })

  it('puts a title that starts with the query before a title that has it and before a text that has it', () => {
    expect(titles(search(entries, 'tab', 10))).toEqual(['Table', 'Tabela com filtros', 'Formulários'])
  })

  it('ignores accents and case, in the query and in the entry', () => {
    expect(titles(search(entries, 'CONFIGURACOES', 10))).toEqual(['Configurações'])
    expect(titles(search(entries, 'formulários', 10))).toEqual(['Formulários'])
  })

  it('asks for every word of the query, wherever each one is', () => {
    expect(titles(search(entries, 'tabela filtros', 10))).toEqual(['Tabela com filtros'])
    expect(titles(search(entries, 'tabela exemplos', 10))).toEqual(['Tabela com filtros'])
    expect(search(entries, 'tabela zzz', 10)).toEqual([])
  })

  it('keeps at most three stories of the same component, so that they do not push the rest out, and respects the limit', () => {
    const many = [...['Sortable', 'Striped', 'Bordered', 'Small', 'Empty'].map((name) => entry(`Table: ${name}`, { family: 'Components/Table' })), entry('Table', { weight: 3 }), entry('Table with filters')]

    expect(titles(search(many, 'table', 10))).toEqual(['Table', 'Table: Empty', 'Table: Small', 'Table: Striped', 'Table with filters'])
    expect(search(many, 'table', 2)).toHaveLength(2)
  })
})

describe('Entries of the documentation', () => {
  it('turns a docs page into the name of the component and a story into the component and the story, with the address of each', () => {
    const entries = docsEntriesOf(stories, 'Documentação')

    expect(entries.find(({ id }) => id === 'docs-components-table--docs')).toMatchObject({ title: 'Table', context: 'Documentação', native: true, href: expect.stringMatching(/\?path=\/docs\/components-table--docs$/) })
    expect(entries.find(({ id }) => id === 'docs-components-table--sortable')).toMatchObject({ title: 'Table: Sortable', family: 'Components/Table', href: expect.stringMatching(/\?path=\/story\/components-table--sortable$/) })
    expect(entries.find(({ id }) => id === 'docs-system-forms-guide--docs')?.title).toBe('Forms guide')
    expect(docsEntriesOf({}, 'Documentação')).toEqual([])
  })
})

describe('Entries of the site', () => {
  it.each([
    ['pt-BR', ptBR],
    ['en', en]
  ] as const)('lists the pages, the examples, the lessons and every version in %s, each with an address of that language', async (language, texts) => {
    const entries = await siteEntries(language, paths[language], texts)
    const hrefOf = (id: string) => entries.find((item) => item.id === id)?.href

    expect(entries.every(({ title, href }) => title !== '' && href.startsWith(paths[language].home))).toBe(true)
    expect(new Set(entries.map(({ id }) => id)).size).toBe(entries.length)
    expect(hrefOf('page-theme')).toBe(paths[language].theme)
    expect(hrefOf('example-tabela')).toBe(`${paths[language].examples}?exemplo=tabela`)
    expect(hrefOf('forms-server')).toBe(`${paths[language].forms}#formularios-servidor`)
    expect(hrefOf('home-question-next')).toBe(`${paths[language].home}#faq`)

    for (const { version } of releases) expect(hrefOf(`news-${version}`)).toBe(`${paths[language].news}#v-${version.replace(/\./g, '-')}`)
  })

  it('has the same entries in both languages', async () => {
    const [portuguese, english] = await Promise.all([siteEntries('pt-BR', paths['pt-BR'], ptBR), siteEntries('en', paths.en, en)])

    expect(english.map(({ id }) => id)).toEqual(portuguese.map(({ id }) => id))
  })
})

describe('Search of the site', () => {
  it('opens from its button on the pages of the site, with no axe violations besides the list that the library draws outside the landmarks', async () => {
    const user = userEvent.setup()
    const { baseElement } = renderSearch()

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(screen.getByRole('dialog', { name: 'Buscar' })).toBeInTheDocument()
    expect(await screen.findByRole('option', { name: 'Início' })).toBeInTheDocument()
    expect(optionsShown()).toEqual(['Início', 'Exemplos', 'Tema', 'Formulários', 'Novidades', 'Sugestões'])
    expect(field()).toHaveFocus()
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })

  it('opens with Ctrl K and with the slash, but not while the visitor is typing somewhere', async () => {
    renderSearch()

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })

    expect(await screen.findByRole('dialog')).toBeInTheDocument()

    fireEvent.keyDown(field(), { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    const input = document.createElement('input')

    document.body.append(input)
    fireEvent.keyDown(input, { key: '/' })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.keyDown(document.body, { key: '/' })

    expect(await screen.findByRole('dialog')).toBeInTheDocument()

    input.remove()
  })

  it('finds a page of the site, a version and the documentation of a component, and says where each one is', async () => {
    const user = userEvent.setup()

    renderSearch()
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await screen.findByRole('option', { name: 'Início' })
    await user.type(field(), 'table')

    expect(optionsShown().slice(0, 4)).toEqual(['Table (Documentação)', 'Table: Small (Documentação)', 'Table: Striped (Documentação)', 'Table: Bordered (Documentação)'])
    expect(optionsShown()).not.toContain('Table: Sortable (Documentação)')

    await user.clear(field())
    await user.type(field(), '0.34')

    expect(optionsShown()).toEqual(['0.34.0: Tabelas com milhares de linhas (Novidades)'])

    await user.clear(field())
    await user.type(field(), 'servidor')

    expect(optionsShown()[0]).toBe('O erro que vem do servidor (Formulários)')
  })

  it('goes to the place that was chosen and closes', async () => {
    const user = userEvent.setup()

    renderSearch()
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await screen.findByRole('option', { name: 'Início' })
    await user.type(field(), 'lista longa')
    await user.click(screen.getByRole('option', { name: 'Lista longa (Exemplos)' }))

    expect(`${window.location.pathname}${window.location.search}`).toBe('/exemplos?exemplo=registro')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('still searches the site when the documentation cannot be read', async () => {
    const user = userEvent.setup()

    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('offline')))
    )
    renderSearch()
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await screen.findByRole('option', { name: 'Início' })
    await user.type(field(), 'tema')

    expect(optionsShown()).toContain('Tema')
  })

  it('searches in English on the English site, with English addresses', async () => {
    const user = userEvent.setup()

    visit('/en')
    renderSearch('en')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByRole('option', { name: 'Home' })).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Search' })).toBeInTheDocument()

    await user.type(field(), 'long list')
    await user.click(screen.getByRole('option', { name: 'Long list (Examples)' }))

    expect(`${window.location.pathname}${window.location.search}`).toBe('/en/examples?exemplo=registro')
  })
})
