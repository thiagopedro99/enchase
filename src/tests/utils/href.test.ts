import { describe, expect, it } from 'vitest'

import { isCurrentHref, isInternalHref, isSamePageHash, isSectionHref, shouldNavigate } from '@utils/href.ts'

const plainClick = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false }

describe('isSectionHref', () => {
  it.each(['#top', '#a-section', '#'])('treats %s as a section of the page', (href) => {
    expect(isSectionHref(href)).toBe(true)
  })

  it.each(['/docs#top', 'https://example.com/#top', '', '/'])('does not treat %j as a section', (href) => {
    expect(isSectionHref(href)).toBe(false)
  })
})

describe('isInternalHref', () => {
  it.each(['/', '/docs', '/docs/intro', '/docs?tab=1', '/docs#top', '/docs/?a=1#b'])('treats %s as a route of the app', (href) => {
    expect(isInternalHref(href)).toBe(true)
  })

  it.each(['//cdn.example.com/a.js', 'https://example.com', 'http://example.com/docs', 'mailto:a@b.co', 'tel:+5511999999999', 'javascript:alert(1)', 'ftp://example.com', '#top', 'docs', './docs', '../docs', '?tab=1', ''])(
    'does not treat %j as a route of the app',
    (href) => {
      expect(isInternalHref(href)).toBe(false)
    }
  )
})

describe('isSamePageHash', () => {
  it.each([
    ['/#recursos', '/'],
    ['/sobre#equipe', '/sobre'],
    ['/sobre/#equipe', '/sobre'],
    ['/sobre?a=1#equipe', '/sobre'],
    ['/sobre#equipe', '/sobre?b=2#contato'],
    ['/docs/api#props', '/docs/api/']
  ])('treats %s as a section of the current page %s', (href, currentHref) => {
    expect(isSamePageHash(href, currentHref)).toBe(true)
  })

  it.each([
    ['/sobre#equipe', '/'],
    ['/docs/api#props', '/docs'],
    ['/docs#props', '/docs/api'],
    ['/sobre', '/sobre'],
    ['/sobre#', '/sobre'],
    ['#equipe', '/'],
    ['https://example.com/#equipe', '/'],
    ['//example.com/#equipe', '/'],
    ['/sobre#equipe', undefined]
  ])('does not treat %s as a section of the current page %s', (href, currentHref) => {
    expect(isSamePageHash(href, currentHref)).toBe(false)
  })
})

describe('isCurrentHref', () => {
  it('matches the same route', () => {
    expect(isCurrentHref('/docs', '/docs')).toBe(true)
  })

  it('matches a parent route of the current page', () => {
    expect(isCurrentHref('/docs', '/docs/intro')).toBe(true)
    expect(isCurrentHref('/docs', '/docs/intro/deep')).toBe(true)
  })

  it('does not match a sibling whose name only starts the same way', () => {
    expect(isCurrentHref('/docs', '/docsx')).toBe(false)
    expect(isCurrentHref('/doc', '/docs')).toBe(false)
  })

  it('matches the root only on the root', () => {
    expect(isCurrentHref('/', '/')).toBe(true)
    expect(isCurrentHref('/', '/docs')).toBe(false)
  })

  it('ignores the trailing slash, the query and the hash on both sides', () => {
    expect(isCurrentHref('/docs/', '/docs')).toBe(true)
    expect(isCurrentHref('/docs', '/docs/')).toBe(true)
    expect(isCurrentHref('/docs?tab=1', '/docs')).toBe(true)
    expect(isCurrentHref('/docs#intro', '/docs')).toBe(true)
    expect(isCurrentHref('/docs', '/docs?tab=2#top')).toBe(true)
    expect(isCurrentHref('/?a=1', '/#top')).toBe(true)
  })

  it('matches only the route itself with exact, never one that is inside it', () => {
    expect(isCurrentHref('/en', '/en', true)).toBe(true)
    expect(isCurrentHref('/en', '/en/theme', true)).toBe(false)
    expect(isCurrentHref('/en', '/en/theme/deep', true)).toBe(false)
    expect(isCurrentHref('/en', '/en/theme', false)).toBe(true)
    expect(isCurrentHref('/en', '/en/theme', undefined)).toBe(true)
  })

  it.each(['/en', '/en/', '/en?x=1', '/en#y'])('ignores the trailing slash, the query and the hash with exact: %s', (location) => {
    expect(isCurrentHref('/en', location, true)).toBe(true)
    expect(isCurrentHref('/en/', location, true)).toBe(true)
    expect(isCurrentHref('/en?a=1#b', location, true)).toBe(true)
  })

  it('keeps the root only on the root with or without exact, and does not match a name that only starts the same way', () => {
    expect(isCurrentHref('/', '/', true)).toBe(true)
    expect(isCurrentHref('/', '/docs', true)).toBe(false)
    expect(isCurrentHref('/', '/docs', false)).toBe(false)
    expect(isCurrentHref('/en', '/entry', true)).toBe(false)
  })

  it('is false when the current location is unknown', () => {
    expect(isCurrentHref('/docs', undefined)).toBe(false)
  })

  it('never marks an external link, a section or a mail link as current', () => {
    expect(isCurrentHref('https://example.com/docs', '/docs')).toBe(false)
    expect(isCurrentHref('//example.com/docs', '/docs')).toBe(false)
    expect(isCurrentHref('#docs', '/docs')).toBe(false)
    expect(isCurrentHref('mailto:a@b.co', '/docs')).toBe(false)
    expect(isCurrentHref('docs', '/docs')).toBe(false)
  })
})

describe('shouldNavigate', () => {
  it('handles a plain click on a route of the app', () => {
    expect(shouldNavigate('/docs', plainClick, {})).toBe(true)
    expect(shouldNavigate('/docs', plainClick, { target: '_self' })).toBe(true)
  })

  it.each([
    ['ctrl', { ctrlKey: true }],
    ['meta', { metaKey: true }],
    ['shift', { shiftKey: true }],
    ['alt', { altKey: true }],
    ['the middle button', { button: 1 }],
    ['the right button', { button: 2 }],
    ['an event already prevented', { defaultPrevented: true }]
  ])('leaves the click to the browser with %s', (_name, change) => {
    expect(shouldNavigate('/docs', { ...plainClick, ...change }, {})).toBe(false)
  })

  it('leaves the click to the browser for a link marked as native', () => {
    expect(shouldNavigate('/docs/', plainClick, { native: true })).toBe(false)
    expect(shouldNavigate('/docs/', plainClick, { native: false })).toBe(true)
  })

  it('leaves the click to the browser for another target or a download', () => {
    expect(shouldNavigate('/docs', plainClick, { target: '_blank' })).toBe(false)
    expect(shouldNavigate('/docs', plainClick, { target: 'frame' })).toBe(false)
    expect(shouldNavigate('/file.pdf', plainClick, { download: '' })).toBe(false)
  })

  it.each(['https://example.com', '//example.com/a', 'mailto:a@b.co', 'tel:123', '#section', 'docs', ''])('leaves %j to the browser', (href) => {
    expect(shouldNavigate(href, plainClick, {})).toBe(false)
  })

  it('leaves a hash link of the current page to the browser and still navigates to the same hash on another page', () => {
    expect(shouldNavigate('/sobre#equipe', plainClick, {}, '/sobre')).toBe(false)
    expect(shouldNavigate('/sobre#equipe', plainClick, {}, '/')).toBe(true)
    expect(shouldNavigate('/sobre#equipe', plainClick, {})).toBe(true)
  })
})
