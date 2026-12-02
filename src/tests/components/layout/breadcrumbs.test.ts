import { pageSections } from '@tests/shared/fixtures/pageSections.ts'
import { describe, expect, it } from 'vitest'

import { deriveBreadcrumbs } from '@components/layout/breadcrumbs.ts'

import type { SidebarSection } from '@components/common/Sidebar/types.ts'

const sections: SidebarSection[] = [
  {
    id: 'nav',
    items: [
      { id: 'home', label: 'Início', href: '/' },
      { id: 'docs', label: 'Docs', href: '/docs' },
      { id: 'docs-api', label: 'API', href: '/docs/api' },
      { id: 'anchor', label: 'Âncora', href: '#x' },
      { id: 'external', label: 'Externo', href: 'https://example.com/docs' },
      { id: 'reference', label: 'Referência', href: '/docs/reference/', native: true }
    ]
  }
]

const derive = (currentHref: string | undefined, activePageSectionId?: string, overrides: Partial<Parameters<typeof deriveBreadcrumbs>[0]> = {}) =>
  deriveBreadcrumbs({ sections, pageSections, currentHref, pageTitle: 'Título da página', activePageSectionId, ...overrides })

describe('deriveBreadcrumbs', () => {
  it('returns only the home item on the home route', () => {
    expect(derive('/')).toEqual([{ value: 'home', label: 'Início', href: '/' }])
  })

  it('prefixes the home link before another route', () => {
    expect(derive('/docs')).toEqual([
      { value: 'home', label: 'Início', href: '/' },
      { value: 'docs', label: 'Docs', href: '/docs' }
    ])
  })

  it('matches the most specific route for nested paths', () => {
    expect(derive('/docs/api').map((item) => item.value)).toEqual(['home', 'docs-api'])
    expect(derive('/docs/api/v2').map((item) => item.value)).toEqual(['home', 'docs-api'])
  })

  it('does not treat a path prefix without a separator as a match', () => {
    expect(derive('/documentos').map((item) => item.value)).toEqual(['home', 'current-page'])
  })

  it('falls back to the page title when no route matches', () => {
    expect(derive('/nao-existe')).toEqual([
      { value: 'home', label: 'Início', href: '/' },
      { value: 'current-page', label: 'Título da página' }
    ])
  })

  it('appends the active page section as the last crumb', () => {
    const trail = derive('/docs', 'intro')

    expect(trail.map((item) => item.value)).toEqual(['home', 'docs', 'intro'])
    expect(trail[2]).toEqual({ value: 'intro', label: 'Introdução', href: '#intro' })
  })

  it('ignores an unknown active section', () => {
    expect(derive('/docs', 'nope').map((item) => item.value)).toEqual(['home', 'docs'])
  })

  it('works without a home route', () => {
    expect(derive('/docs', undefined, { sections: [{ id: 'nav', items: [{ id: 'docs', label: 'Docs', href: '/docs' }] }] })).toEqual([{ value: 'docs', label: 'Docs', href: '/docs' }])
  })

  it('ignores items that are not routes of the app', () => {
    const ids = derive('/docs/reference/x').map((item) => item.value)

    expect(ids).not.toContain('anchor')
    expect(ids).not.toContain('external')
    expect(ids).not.toContain('reference')
    expect(ids).toEqual(['home', 'docs'])
  })

  it('does not take a hash link of the current page for a route', () => {
    const landing: SidebarSection[] = [
      {
        id: 'nav',
        items: [
          { id: 'home', label: 'Início', href: '/' },
          { id: 'features', label: 'Recursos', href: '/#recursos' },
          { id: 'about', label: 'Sobre', href: '/sobre#equipe' }
        ]
      }
    ]

    expect(derive('/', undefined, { sections: landing })).toEqual([{ value: 'home', label: 'Início', href: '/' }])
    expect(derive('/sobre', undefined, { sections: landing }).map((item) => item.value)).toEqual(['home', 'current-page'])
  })
})

describe('deriveBreadcrumbs with an item with exact', () => {
  const english = (exact: boolean | undefined): SidebarSection[] => [
    {
      id: 'en',
      items: [
        { id: 'home', label: 'Home', href: '/en', exact },
        { id: 'theme', label: 'Theme', href: '/en/theme' },
        { id: 'news', label: 'News', href: '/en/news' }
      ]
    }
  ]

  const trailOf = (currentHref: string, exact: boolean) => derive(currentHref, undefined, { sections: english(exact) }).map((item) => item.value)

  it('puts the exact root before the page, as the home at / is, and not as the current page', () => {
    expect(trailOf('/en/theme', true)).toEqual(['home', 'theme'])
    expect(trailOf('/en/news/2026', true)).toEqual(['home', 'news'])
    expect(trailOf('/en/other', true)).toEqual(['home', 'current-page'])
  })

  it('ends the trail on the exact item on its own route, however the route is written', () => {
    for (const route of ['/en', '/en/', '/en?x=1', '/en#y']) expect(trailOf(route, true), route).toEqual(['home'])
  })

  it('does not take an exact item that is not an ancestor of the page for its root', () => {
    expect(trailOf('/fr/theme', true)).toEqual(['current-page'])
    expect(trailOf('/entry', true)).toEqual(['current-page'])
  })

  it('keeps the home at / as the root when there is one', () => {
    const both: SidebarSection[] = [{ id: 'nav', items: [{ id: 'site', label: 'Site', href: '/' }, ...english(true)[0].items] }]

    expect(derive('/en/theme', undefined, { sections: both }).map((item) => item.value)).toEqual(['site', 'theme'])
  })

  it('derives from an item without exact as it did, with no root and the item as the current page', () => {
    expect(trailOf('/en/theme', false)).toEqual(['theme'])
    expect(trailOf('/en/other', false)).toEqual(['home'])
  })
})