import type { SiteTexts } from './pt-BR.ts'

export const en: SiteTexts = {
  name: 'English',
  description: 'Accessible, configurable React components, ready to use. WCAG 2.2 AA, standardized motion and five visual styles.',
  navigation: {
    home: 'Home',
    examples: 'Examples',
    theme: 'Theme',
    forms: 'Forms',
    news: 'News',
    suggestions: 'Suggestions',
    docs: 'Documentation'
  },
  footer: {
    notice: 'MIT License.',
    docs: 'Documentation'
  },
  loading: 'Loading the page',
  search: {
    open: 'Search',
    shortcut: 'Search (Ctrl K)',
    title: 'Search',
    label: 'Search the site and the documentation',
    placeholder: 'A component, a page, a version',
    hint: 'Type to search the pages of the site, the versions and the documentation of the components. The arrows choose and Enter opens.',
    docs: 'Documentation',
    labelOf: (title, context) => (context ? `${title} (${context})` : title)
  },
  untranslated: {
    title: 'This page has not been translated yet',
    text: 'For now it only exists in Portuguese.'
  },
  copy: {
    code: (label) => `Copy: ${label}`,
    copied: 'Code copied',
    failed: 'Could not copy. Select the text and copy it.'
  },
  titleOf: (page) => `${page} · Enchase`
}
