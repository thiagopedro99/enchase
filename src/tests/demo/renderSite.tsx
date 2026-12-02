import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { render, screen } from '@testing-library/react'

import { ptBR } from '@locales/ptBR.ts'
import { en } from '@locales/en.ts'

import { SiteProvider, TextsProvider } from '@demo/site.ts'
import { siteOf } from '@demo/siteOf.ts'
import App from '@demo/App.tsx'

import type { RenderWithProvidersOptions } from '@tests/types.ts'
import type { Language, PageName } from '@demo/language.ts'
import type { ReactElement } from 'react'

type RenderSiteOptions = RenderWithProvidersOptions & { language?: Language; page?: PageName; texts?: unknown }

const locales = { 'pt-BR': ptBR, en }

export const renderSite = (ui: ReactElement, { language = 'pt-BR', page = 'home', texts = null, ...options }: RenderSiteOptions = {}) =>
  renderWithProviders(
    <SiteProvider value={siteOf(language, page)}>
      <TextsProvider value={texts}>{ui}</TextsProvider>
    </SiteProvider>,
    { locale: locales[language], ...options }
  )

export const renderApp = async () => {
  const view = render(<App />)

  await screen.findByRole('heading', { level: 1 }, { timeout: 10000 })

  return view
}
