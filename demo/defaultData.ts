import type { FooterProps, SidebarItem, SidebarSection } from 'enchase'
import type { PageName } from './language.ts'
import type { SiteTexts } from './texts/pt-BR.ts'

export const brand = 'Enchase'

export const repositoryUrl = 'https://github.com/thiagopedro99/enchase'

export const packageUrl = 'https://www.npmjs.com/package/enchase'

export const changelogUrl = `${repositoryUrl}/blob/main/CHANGELOG.md`

export const issuesUrl = `${repositoryUrl}/issues`

export const suggestUrl = `${repositoryUrl}/issues/new?template=feature_request.md`

export const docsUrl = import.meta.env.DEV ? 'http://localhost:6006/' : 'https://enchase-docs.othiagosilva.com.br/'

export const docsIndexUrl = import.meta.env.DEV ? `${docsUrl}index.json` : '/storybook-index.json'

const pageOrder: Exclude<PageName, 'home'>[] = ['examples', 'theme', 'forms', 'news', 'suggestions']

const pageIds: Record<PageName, string> = {
  home: 'inicio',
  examples: 'exemplos',
  theme: 'tema',
  forms: 'formularios',
  news: 'novidades',
  suggestions: 'sugestoes'
}

export const pageLinksOf = ({ navigation }: SiteTexts, paths: Record<PageName, string>): SidebarItem[] => [...pageOrder.map((page) => ({ id: pageIds[page], label: navigation[page], href: paths[page] })), { id: 'docs', label: navigation.docs, href: docsUrl, native: true }]

export const siteNavigationOf = (texts: SiteTexts, paths: Record<PageName, string>): SidebarSection[] => [
  {
    id: 'site',
    items: [{ id: pageIds.home, label: texts.navigation.home, href: paths.home, exact: true }, ...pageLinksOf(texts, paths)]
  }
]

export const footerPropsOf = ({ navigation, footer }: SiteTexts, paths: Record<PageName, string>): FooterProps => ({
  companyName: brand,
  notice: footer.notice,
  links: [{ label: footer.docs, href: docsUrl }, { label: 'GitHub', href: repositoryUrl }, { label: 'npm', href: packageUrl }, ...pageOrder.map((page) => ({ label: navigation[page], href: paths[page] }))]
})
