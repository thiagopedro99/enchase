import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderApp } from './renderSite.tsx'

import { navigate } from '@demo/router.ts'

const menu = () => screen.getByRole('navigation', { name: 'Navegação principal' })

const titled = (text: string) => screen.findByRole('heading', { level: 1, name: new RegExp(text) }, { timeout: 5000 })

const visit = (path: string) => window.history.replaceState(null, '', path)

beforeEach(() => {
  window.sessionStorage.clear()
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(JSON.stringify({ total_count: 0, items: [] }), { status: 200 })))
  )
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  visit('/')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Site routes', () => {
  it('opens the landing page at the root and starts in the shadcn style', async () => {
    visit('/')
    await renderApp()

    expect(await titled('Componentes React')).toBeInTheDocument()
    expect(screen.getByLabelText('O tema que você está vendo')).toHaveTextContent('style: shadcn')
  })

  it('opens each page by its address, with or without the trailing slash', async () => {
    visit('/novidades/')

    const first = await renderApp()

    expect(await titled('O que mudou em cada versão')).toBeInTheDocument()

    first.unmount()
    visit('/sugestoes')
    await renderApp()

    expect(await titled('O que você quer ver na Enchase?')).toBeInTheDocument()
  })

  it('falls back to the landing page on an address it does not know', async () => {
    visit('/nada')
    await renderApp()

    expect(await titled('Componentes React')).toBeInTheDocument()
  })

  it('moves between the pages from the menu without reloading, and back with the browser', async () => {
    const user = userEvent.setup()

    visit('/')
    await renderApp()

    await user.click(within(menu()).getByRole('link', { name: 'Novidades' }))

    expect(window.location.pathname).toBe('/novidades')
    expect(await titled('O que mudou em cada versão')).toBeInTheDocument()

    await user.click(within(menu()).getByRole('link', { name: 'Sugestões' }))

    expect(window.location.pathname).toBe('/sugestoes')
    expect(await screen.findByRole('heading', { name: 'Ainda não há sugestões' })).toBeInTheDocument()

    await user.click(within(menu()).getByRole('link', { name: 'Início' }))

    expect(window.location.pathname).toBe('/')
    expect(await titled('Componentes React')).toBeInTheDocument()

    visit('/novidades')
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'))
    })

    expect(await titled('O que mudou em cada versão')).toBeInTheDocument()
  })

  it('keeps the look picked on the landing page when the visitor comes back to it', async () => {
    const user = userEvent.setup()

    visit('/')
    await renderApp()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Estilo' })).getByRole('radio', { name: 'Workbench' }))
    await user.click(within(menu()).getByRole('link', { name: 'Novidades' }))
    await user.click(within(menu()).getByRole('link', { name: 'Início' }))

    expect(await screen.findByLabelText('O tema que você está vendo', undefined, { timeout: 5000 })).toHaveTextContent('style: workbench')
  })

  it('leaves an address of another app to the browser', () => {
    const assign = vi.fn()

    vi.stubGlobal('location', { ...window.location, href: window.location.href, assign })
    navigate('/docs/')

    expect(assign).toHaveBeenCalledWith('/docs/')
  })
})
