import { languages, paths } from './language.ts'

import type { Site } from './site.ts'

const alternateMark = 'data-site-alternate'

const openGraphLocales = { 'pt-BR': 'pt_BR', en: 'en_US' }

const meta = (selector: string) => document.head.querySelector<HTMLMetaElement>(selector)

const alternate = (language: string, href: string) => {
  const link = document.createElement('link')

  link.rel = 'alternate'
  link.hreflang = language
  link.href = href
  link.setAttribute(alternateMark, '')

  return link
}

export const syncHead = ({ language, page, texts }: Site) => {
  const origin = window.location.origin

  document.documentElement.lang = language
  document.head.querySelectorAll(`link[${alternateMark}]`).forEach((link) => link.remove())
  document.head.append(...languages.map((other) => alternate(other, `${origin}${paths[other][page]}`)), alternate('x-default', `${origin}${paths['pt-BR'][page]}`))

  for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) meta(selector)?.setAttribute('content', texts.description)

  meta('meta[property="og:locale"]')?.setAttribute('content', openGraphLocales[language])
}
