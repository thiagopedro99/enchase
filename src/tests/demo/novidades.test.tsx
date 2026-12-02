import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from '@tests/axe.ts'
import { renderSite } from './renderSite.tsx'

import { currentVersion, releases } from '@demo/pages/novidades/defaultData.ts'
import { longDate, shortDate } from '@demo/pages/novidades/dates.ts'
import { noteOf } from '@demo/pages/novidades/notes.ts'
import ptBR from '@demo/pages/novidades/texts/pt-BR.tsx'
import Novidades from '@demo/pages/novidades/index.tsx'
import en from '@demo/pages/novidades/texts/en.tsx'
import { changelogUrl } from '@demo/defaultData.ts'
import manifest from '../../../package.json'

import type { GroupKind, ReleaseNote, ReleaseShape, ReleaseTexts } from '@demo/pages/novidades/types.ts'

const shapes: readonly ReleaseShape[] = releases

const dictionaries = { 'pt-BR': ptBR, en }

const renderPage = () => renderSite(<Novidades />, { route: '/novidades', page: 'news', texts: ptBR })

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

const numbers = (version: string) => version.split('.').map(Number)

const newer = (a: string, b: string) => {
  const [left, right] = [numbers(a), numbers(b)]
  const index = left.findIndex((part, position) => part !== right[position])

  return index !== -1 && (left[index] ?? 0) > (right[index] ?? 0)
}

describe('Release notes data', () => {
  it('has an entry for the version in package.json, and it is the first one', () => {
    expect(currentVersion).toBe(manifest.version)
  })

  it('lists the versions from the newest to the oldest, each one once', () => {
    const versions = releases.map(({ version }) => version)

    expect(new Set(versions).size).toBe(versions.length)

    versions.slice(1).forEach((version, index) => expect(newer(versions[index] ?? '', version)).toBe(true))
  })

  it('compares each version with the one right before it in the list', () => {
    releases.slice(0, -1).forEach(({ previous }, index) => expect(previous).toBe(releases[index + 1]?.version))
  })

  it.each(['pt-BR', 'en'] as const)('says something about every version, in %s, and about nothing else', (language) => {
    const texts: Record<string, ReleaseTexts> = dictionaries[language].releases

    expect(Object.keys(texts)).toEqual(releases.map(({ version }) => version))

    for (const { version, groups, blocks } of shapes) {
      const { title, summary, groups: items, migration } = texts[version] as ReleaseTexts

      expect(title).not.toBe('')
      expect(summary).not.toBe('')
      expect(Object.keys(items).sort()).toEqual([...groups].sort())

      for (const kind of groups) expect(items[kind]?.length).toBeGreaterThan(0)

      expect(migration === undefined).toBe(blocks === undefined)
      expect(migration?.blocks ?? []).toHaveLength(blocks?.length ?? 0)
      expect(migration?.text ?? 'none').not.toBe('')
    }
  })

  it('writes in English the same entries that it writes in Portuguese, with the same number of items and blocks', () => {
    for (const { version } of releases) {
      const [portuguese, english] = [ptBR.releases[version] as ReleaseTexts, en.releases[version] as ReleaseTexts]

      expect(english.title).not.toBe(portuguese.title)
      expect(english.summary).not.toBe(portuguese.summary)

      for (const [kind, items] of Object.entries(portuguese.groups)) expect(english.groups[kind as GroupKind]).toHaveLength(items.length)

      expect(english.migration?.blocks.length).toBe(portuguese.migration?.blocks.length)
    }
  })

  it('keeps the structure of an entry once, whatever the language', () => {
    const [portuguese, english] = [releases.map((release) => noteOf(release, ptBR.releases[release.version], 'pt-BR')), releases.map((release) => noteOf(release, en.releases[release.version], 'en'))]

    portuguese.forEach((note, index) => {
      const other = english[index] as ReleaseNote

      expect(other.version).toBe(note.version)
      expect(other.behavior).toBe(note.behavior)
      expect(other.groups.map(({ kind }) => kind)).toEqual(note.groups.map(({ kind }) => kind))
      expect(other.migration?.blocks.map(({ language }) => language)).toEqual(note.migration?.blocks.map(({ language }) => language))
    })
  })
})

describe('Dates of the release notes', () => {
  it.each([
    ['2026-12-01', '1 de dezembro de 2026', '1 dez'],
    ['2026-11-30', '30 de novembro de 2026', '30 nov'],
    ['2026-11-12', '12 de novembro de 2026', '12 nov'],
    ['2026-11-06', '6 de novembro de 2026', '6 nov'],
    ['2026-05-03', '3 de maio de 2026', '3 mai']
  ])('writes %s in Portuguese as it was written by hand', (iso, long, short) => {
    expect(longDate(iso, 'pt-BR')).toBe(long)
    expect(shortDate(iso, 'pt-BR')).toBe(short)
  })

  it.each([
    ['2026-12-01', 'December 1, 2026', 'Dec 1'],
    ['2026-11-30', 'November 30, 2026', 'Nov 30'],
    ['2026-11-06', 'November 6, 2026', 'Nov 6']
  ])('writes %s in English', (iso, long, short) => {
    expect(longDate(iso, 'en')).toBe(long)
    expect(shortDate(iso, 'en')).toBe(short)
  })
})

describe('Release notes page', () => {
  it('has no axe violations', async () => {
    const { container } = renderPage()

    expect(await axe(container)).toHaveNoViolations()
  })

  it('exposes one h1 and never skips a heading level', () => {
    renderPage()

    const levels = headingLevels()

    expect(levels.filter((level) => level === 1)).toHaveLength(1)

    levels.slice(1).forEach((level, index) => expect(level - (levels[index] ?? 0)).toBeLessThanOrEqual(1))
  })

  it('draws one article per version, named by its title', () => {
    renderPage()

    expect(screen.getAllByRole('article').map((article) => article.getAttribute('aria-labelledby'))).toHaveLength(releases.length)

    for (const { version } of releases) expect(screen.getByRole('article', { name: (ptBR.releases[version] as ReleaseTexts).title })).toBeInTheDocument()
  })

  it('keeps only the versions that change behavior when the switch is on', async () => {
    const user = userEvent.setup()

    renderPage()

    await user.click(screen.getByRole('switch', { name: 'Só as que mudam comportamento' }))

    expect(screen.getAllByRole('article')).toHaveLength(releases.filter(({ behavior }) => behavior).length)

    await user.click(screen.getByRole('switch', { name: 'Só as que mudam comportamento' }))

    expect(screen.getAllByRole('article')).toHaveLength(releases.length)
  })

  it('marks the current page in the menu and names the page in the title', () => {
    renderPage()

    const menu = screen.getByRole('navigation', { name: 'Navegação principal' })

    expect(within(menu).getByRole('link', { name: 'Novidades' })).toHaveAttribute('aria-current', 'page')
    expect(document.title).toBe('Novidades · Enchase')
  })

  it('sends the technical changelog to GitHub in a new tab', () => {
    renderPage()

    const link = screen.getByRole('link', { name: /^Changelog técnico/ })

    expect(link).toHaveAttribute('href', changelogUrl)
    expect(link).toHaveAttribute('target', '_blank')
  })
})
