import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { render, screen } from '@testing-library/react'

import { SiteProvider, TextsProvider } from '@demo/site.ts'
import { siteOf } from '@demo/siteOf.ts'
import App from '@demo/App.tsx'

import type { RenderWithProvidersOptions } from '@tests/types.ts'
import type { Language, PageName } from '@demo/language.ts'
import type { ReactElement } from 'react'

type RenderSiteOptions = RenderWithProvidersOptions & { language?: Language; page?: PageName; texts?: unknown }

export const renderSite = (ui: ReactElement, { language = 'pt-BR', page = 'home', texts = null, ...options }: RenderSiteOptions = {}) =>
  renderWithProviders(
    <SiteProvider value={siteOf(language, page)}>
      <TextsProvider value={texts}>{ui}</TextsProvider>
    </SiteProvider>,
    options
  )

export const renderApp = async () => {
  const view = render(<App />)

  await screen.findByRole('heading', { level: 1 })

  return view
}
