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
