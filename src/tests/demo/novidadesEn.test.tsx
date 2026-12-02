import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { renderApp, renderSite } from './renderSite.tsx'
import { leftInPortuguese, visibleTexts } from './newsAndSuggestionsGuard.ts'
import { en as locale } from '@locales/en.ts'

import { currentVersion, oldestVersion, releases } from '@demo/pages/novidades/defaultData.ts'
import ptBR from '@demo/pages/novidades/texts/pt-BR.tsx'
import Novidades from '@demo/pages/novidades/index.tsx'
import en from '@demo/pages/novidades/texts/en.tsx'
import { changelogUrl } from '@demo/defaultData.ts'

import type { ReleaseTexts } from '@demo/pages/novidades/types.ts'

const renderEnglish = () => renderSite(<Novidades />, { language: 'en', page: 'news', texts: en, route: '/en/news', locale })

const renderPortuguese = () => renderSite(<Novidades />, { language: 'pt-BR', page: 'news', texts: ptBR, route: '/novidades' })

const titleOf = (version: string) => (en.releases[version as keyof typeof en.releases] as ReleaseTexts).title

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

const sameInBothLanguages = ['Enchase', 'GitHub', 'npm', 'App.tsx', 'main.tsx', 'tsx', 'css']

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  window.history.replaceState(null, '', '/')
  document.documentElement.lang = 'pt-BR'
  vi.restoreAllMocks()
})

describe('Release notes page in English', () => {
  it('shows the page in English, with the heading, the current version and the title of the document', () => {
    renderEnglish()

    expect(screen.getByRole('heading', { level: 1, name: 'What changed in each version' })).toBeInTheDocument()
    expect(screen.getByText('Current version')).toBeInTheDocument()
    expect(document.title).toBe('News · Enchase')
    expect(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'News' })).toHaveAttribute('href', '/en/news')
  })

  it('has no axe violations', async () => {
    const { container } = renderEnglish()

    expect(await axe(container)).toHaveNoViolations()
  })

  it('exposes one h1 and never skips a heading level', () => {
    renderEnglish()

    const levels = headingLevels()

    expect(levels.filter((level) => level === 1)).toHaveLength(1)

    levels.slice(1).forEach((level, index) => expect(level - (levels[index] ?? 0)).toBeLessThanOrEqual(1))
  })

  it('draws one article per version, named by its English title, with the date in English', () => {
    renderEnglish()

    for (const { version } of releases) expect(screen.getByRole('article', { name: titleOf(version) })).toBeInTheDocument()

    const article = screen.getByRole('article', { name: 'Tables with thousands of rows' })

    expect(within(article).getByText(currentVersion)).toBeInTheDocument()
    expect(within(article).getByText('December 1, 2026')).toBeInTheDocument()
    expect(within(screen.getByRole('complementary', { name: 'Versions' })).getAllByText('Dec 1')).toHaveLength(2)
  })

  it('labels the groups, the behavior badge and the migration in English', () => {
    renderEnglish()

    const article = screen.getByRole('article', { name: 'Tree and resizable columns' })

    expect(within(article).getByText('Changes behavior')).toBeInTheDocument()
    expect(within(article).getByText('New')).toBeInTheDocument()
    expect(within(article).getByText('Changed')).toBeInTheDocument()
    expect(within(article).getByRole('heading', { level: 3, name: 'How to migrate' })).toBeInTheDocument()
    expect(within(article).getByRole('link', { name: 'Compare with 0.32.0' })).toHaveAttribute('href', expect.stringContaining('/compare/v0.32.0...v0.33.0'))
    expect(within(article).getByRole('link', { name: 'Technical notes for 0.33.0' })).toBeInTheDocument()
    expect(within(screen.getByRole('article', { name: 'Fix in the shadcn style' })).getByText('Fixed')).toBeInTheDocument()
  })

  it('names the code of the migration in English', () => {
    renderEnglish()

    const article = screen.getByRole('article', { name: 'Tables with thousands of rows' })

    expect(within(article).getByLabelText('Long list')).toHaveTextContent('rows: records')
    expect(within(article).getByLabelText('Page that comes from the server')).toHaveTextContent('rows={page.orders}')
  })

  it('keeps only the versions that change behavior when the switch is on', async () => {
    const user = userEvent.setup()

    renderEnglish()

    await user.click(screen.getByRole('switch', { name: 'Only those that change behavior' }))

    expect(screen.getAllByRole('article')).toHaveLength(releases.filter(({ behavior }) => behavior).length)
    expect(screen.queryByRole('article', { name: 'Tables with thousands of rows' })).not.toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Tree and resizable columns' })).toBeInTheDocument()
  })

  it('points the technical changelog and the older versions to GitHub, in English', () => {
    renderEnglish()

    const link = screen.getByRole('link', { name: /^Technical changelog/ })

    expect(link).toHaveAttribute('href', changelogUrl)
    expect(link).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('heading', { level: 2, name: `Versions before ${oldestVersion}` })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Open the changelog/ })).toHaveAttribute('href', changelogUrl)
  })

  it('leaves nothing in Portuguese', () => {
    const portuguese = renderPortuguese()
    const inPortuguese = visibleTexts()

    portuguese.unmount()
    renderEnglish()

    expect(leftInPortuguese(inPortuguese, visibleTexts(), sameInBothLanguages)).toEqual([])
  })
})

describe('Release notes in the whole app', () => {
  it('shows the English address in English, with no notice of a missing translation', async () => {
    window.history.replaceState(null, '', '/en/news')

    await renderApp()

    expect(screen.getByRole('heading', { level: 1, name: 'What changed in each version' })).toBeInTheDocument()
    expect(screen.queryByText('This page has not been translated yet')).not.toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByRole('link', { name: 'Português' })).toHaveAttribute('href', '/novidades')
  })
})
