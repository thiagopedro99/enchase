import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { knownPlaceOf, languageStorageKey, languages, paths, placeOf, preferredLanguage, untranslated } from '@demo/language.ts'
import { settleLanguage } from '@demo/settleLanguage.ts'
import { ptBR } from '@demo/texts/pt-BR.ts'
import { renderApp } from './renderSite.tsx'
import { en } from '@demo/texts/en.ts'

const visit = (address: string) => window.history.replaceState(null, '', address)

const menu = (name: string) => screen.getByRole('navigation', { name })

const speak = (...tags: string[]) => vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(tags)

const shape = (value: unknown): unknown => (value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)])) : typeof value)

beforeEach(() => {
  window.localStorage.clear()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  visit('/')
  document.documentElement.lang = 'pt-BR'
  vi.restoreAllMocks()
})

describe('Addresses of the site in each language', () => {
  it('gives every page one address in each language, and no address to two pages', () => {
    const all = languages.flatMap((language) => Object.values(paths[language]))

    expect(new Set(all).size).toBe(all.length)
    expect(Object.keys(paths.en)).toEqual(Object.keys(paths['pt-BR']))
  })

  it('reads the language and the page from the address, with or without the trailing slash', () => {
    expect(placeOf('/')).toEqual({ language: 'pt-BR', page: 'home' })
    expect(placeOf('/tema/')).toEqual({ language: 'pt-BR', page: 'theme' })
    expect(placeOf('/en')).toEqual({ language: 'en', page: 'home' })
    expect(placeOf('/en/theme/')).toEqual({ language: 'en', page: 'theme' })
  })

  it('falls back to the home page of the language of an address that it does not know', () => {
    expect(placeOf('/nada')).toEqual({ language: 'pt-BR', page: 'home' })
    expect(placeOf('/en/nothing')).toEqual({ language: 'en', page: 'home' })
    expect(placeOf('/entrar')).toEqual({ language: 'pt-BR', page: 'home' })
    expect(knownPlaceOf('/en/nothing')).toBeUndefined()
  })

  it('prefers Portuguese for a browser that lists it, and English for the others', () => {
    expect(preferredLanguage(['pt-BR', 'en'])).toBe('pt-BR')
    expect(preferredLanguage(['en-US', 'pt'])).toBe('pt-BR')
    expect(preferredLanguage(['en-US', 'es'])).toBe('en')
    expect(preferredLanguage([])).toBe('pt-BR')
  })
})

describe('Texts of the frame of the site', () => {
  it('has the same texts, of the same kind, in both languages', () => {
    expect(shape(en)).toEqual(shape(ptBR))
  })
})

describe('Language of the first visit', () => {
  const translated = Object.keys(paths.en).find((page) => !untranslated.en.includes(page as never))

  it('leaves a browser in Portuguese where it is', () => {
    speak('pt-BR', 'en')
    visit('/tema?cantos=pill')
    settleLanguage()

    expect(window.location.pathname).toBe('/tema')
  })

  it.skipIf(!translated)('takes a browser in another language to the English address of the same page, and keeps the rest of the address', () => {
    const page = translated as keyof typeof paths.en

    speak('en-US')
    visit(`${paths['pt-BR'][page]}?cantos=pill#x`)
    settleLanguage()

    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe(`${paths.en[page]}?cantos=pill#x`)
  })

  it('does not send anyone to a page that has no translation yet', () => {
    speak('en-US')

    for (const page of untranslated.en) {
      visit(paths['pt-BR'][page])
      settleLanguage()

      expect(window.location.pathname).toBe(paths['pt-BR'][page])
    }
  })

  it('never overrides the language that the visitor chose, nor an address that already names one', () => {
    speak('en-US')
    window.localStorage.setItem(languageStorageKey, 'pt-BR')
    visit('/')
    settleLanguage()

    expect(window.location.pathname).toBe('/')

    window.localStorage.clear()
    speak('pt-BR')
    visit('/en')
    settleLanguage()

    expect(window.location.pathname).toBe('/en')
  })
})

describe('Site in English', () => {
  it('speaks English in the frame, in the labels of the library and in the language of the document', async () => {
    visit('/en/news')
    await renderApp()

    expect(document.documentElement.lang).toBe('en')
    expect(
      within(menu('Main navigation'))
        .getAllByRole('link')
        .map((link) => link.textContent)
    ).toEqual(expect.arrayContaining(['Home', 'Examples', 'Theme', 'Forms', 'News', 'Suggestions', 'Documentation']))
    expect(within(menu('Main navigation')).getByRole('link', { name: 'Theme' })).toHaveAttribute('href', '/en/theme')
    expect(
      within(menu('Main navigation'))
        .getAllByRole('link')
        .filter((link) => link.getAttribute('aria-current') === 'page')
        .map((link) => link.textContent)
    ).toEqual(['News'])
  })

  it('tells the browser and the crawlers the address of the page in each language, and describes the site in the language of the page', async () => {
    const description = document.createElement('meta')

    description.name = 'description'
    description.content = ptBR.description
    document.head.append(description)
    visit('/en/theme')

    const first = await renderApp()
    const alternates = () => [...document.head.querySelectorAll('link[rel="alternate"]')].map((link) => `${link.getAttribute('hreflang')} ${link.getAttribute('href')}`)

    expect(alternates()).toEqual([`pt-BR ${window.location.origin}/tema`, `en ${window.location.origin}/en/theme`, `x-default ${window.location.origin}/tema`])
    expect(description.content).toBe(en.description)

    first.unmount()
    visit('/novidades')
    await renderApp()

    expect(alternates()).toEqual([`pt-BR ${window.location.origin}/novidades`, `en ${window.location.origin}/en/news`, `x-default ${window.location.origin}/novidades`])
    expect(description.content).toBe(ptBR.description)

    description.remove()
  })

  it('offers the same page in the other language, with the rest of the address, and remembers the choice', async () => {
    const user = userEvent.setup()

    visit('/en/theme?cantos=pill')
    await renderApp()

    const link = screen.getByRole('link', { name: 'Português' })

    expect(link).toHaveAttribute('href', '/tema?cantos=pill')
    expect(link).toHaveAttribute('lang', 'pt-BR')
    expect(link).toHaveAttribute('hreflang', 'pt-BR')

    await user.click(link)

    expect(window.location.pathname).toBe('/tema')
    expect(window.location.search).toBe('?cantos=pill')
    expect(window.localStorage.getItem(languageStorageKey)).toBe('pt-BR')
    expect(await screen.findByRole('link', { name: 'English' })).toHaveAttribute('href', '/en/theme?cantos=pill')
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('says so on a page that has no translation yet, and says nothing in Portuguese', async () => {
    const page = untranslated.en[0]

    if (!page) return

    visit(paths.en[page])

    const first = await renderApp()

    expect(screen.getByText('This page has not been translated yet')).toBeInTheDocument()

    first.unmount()
    visit(paths['pt-BR'][page])
    await renderApp()

    expect(screen.queryByText('Esta página ainda não foi traduzida')).not.toBeInTheDocument()
  })
})
