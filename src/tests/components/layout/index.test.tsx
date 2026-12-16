import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { describeDialogContract } from '@tests/shared/contracts/dialogContract.tsx'
import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { navigationSections } from '@tests/shared/fixtures/navigationSections.tsx'
import { pageSections } from '@tests/shared/fixtures/pageSections.ts'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { setViewportWidth } from '@tests/viewport.ts'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'

import { ptBR } from '@locales/ptBR.ts'
import { ColorModeProvider } from '@components/colorMode/index.tsx'
import UIProvider from '@components/uiProvider/index.tsx'
import { brand, brandLogo, demoSections, docsUrl, footerProps } from '@tests/shared/fixtures/layoutBranding.tsx'
import Layout from '@components/layout/index.tsx'
import { Button } from '@components/common/Button/index.tsx'
import { ButtonLink } from '@components/common/ButtonLink/index.tsx'
import { renderToStaticMarkup } from 'react-dom/server'

import type { DialogContractAdapter } from '@tests/shared/contracts/types.ts'

const page = (props: Partial<Parameters<typeof Layout>[0]> = {}) => (
  <Layout pageTitle="Teste" brand={brand} brandLogo={brandLogo} footerProps={footerProps} navigationSections={navigationSections} {...props}>
    <h1>Conteúdo</h1>
  </Layout>
)

beforeEach(() => {
  setViewportWidth(1280)
})

afterEach(() => setViewportWidth(1024))

describe('Layout with sidebar (default, desktop)', () => {
  it('shows the persistent sidebar and an app bar with the menu button, breadcrumb and theme toggle', () => {
    renderWithProviders(page(), { route: '/components' })
    const banner = screen.getByRole('banner')

    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument()
    expect(within(banner).getByRole('button', { name: 'Recolher menu lateral' })).toBeInTheDocument()
    expect(within(banner).getByRole('navigation', { name: 'Trilha de navegação' })).toBeInTheDocument()
    expect(within(banner).getByRole('button', { name: 'Mudar para tema escuro' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Abrir menu' })).not.toBeInTheDocument()
  })

  it('exposes banner, navigation, main and contentinfo landmarks', () => {
    renderWithProviders(page({ pageTitle: 'Minha página' }))

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('credits the project and its license in the footer with the current year', () => {
    renderWithProviders(page())

    expect(screen.getByRole('contentinfo')).toHaveTextContent(`© ${new Date().getFullYear()} Enchase. Licença MIT.`)
  })

  it('ships without a brand, a footer notice or navigation of its own', () => {
    renderWithProviders(
      <Layout>
        <h1>Conteúdo</h1>
      </Layout>
    )

    expect(screen.queryByRole('link', { name: 'Enchase' })).not.toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(`© ${new Date().getFullYear()}`)
    expect(screen.getByRole('contentinfo')).not.toHaveTextContent('Enchase')
    expect(within(screen.getByRole('navigation', { name: 'Navegação principal' })).queryAllByRole('link')).toHaveLength(0)
  })

  it('marks the root and its parts with slots and keeps the caller className, style and attributes', () => {
    const { container } = renderWithProviders(page({ className: 'mine', style: { color: 'red' }, id: 'app' }))
    const root = container.querySelector('[data-slot="layout"]') as HTMLElement

    expect(root.className.split(' ').at(-1)).toBe('mine')
    expect(root).toHaveStyle({ color: 'rgb(255, 0, 0)' })
    expect(root).toHaveAttribute('id', 'app')
    for (const name of ['layout-main', 'layout-sidebar', 'layout-footer', 'layout-header', 'layout-skip-link']) {
      expect(root.querySelector(`[data-slot="${name}"]`), name).not.toBeNull()
    }
    expect(root.querySelector('[data-slot="brand"]')).not.toBeNull()
    expect(root.querySelector('[data-slot="menu-toggle-icon"]')).not.toBeNull()
  })

  it('leaves the document title to the page', () => {
    document.title = 'Original'
    renderWithProviders(page({ pageTitle: 'Painel', brand: 'Aurora' }))

    expect(document.title).toBe('Original')
  })

  it('offers the documentation as a plain link in the demo navigation', () => {
    renderWithProviders(
      <Layout pageTitle="Teste" navigationSections={demoSections}>
        <h1>Conteúdo</h1>
      </Layout>
    )
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })

    expect(within(nav).getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/')
    expect(within(nav).getByRole('link', { name: 'Documentação' })).toHaveAttribute('href', docsUrl)
  })

  it('renders the sidebar footer slot and tells it when the sidebar is collapsed', () => {
    const footer = ({ collapsed }: { collapsed: boolean }) => <span>{collapsed ? 'Rodapé compacto' : 'Rodapé completo'}</span>
    const { unmount } = renderWithProviders(page({ sidebarFooter: footer }))

    expect(within(screen.getByRole('navigation', { name: 'Navegação principal' }).parentElement as HTMLElement).getByText('Rodapé completo')).toBeInTheDocument()

    unmount()
    renderWithProviders(page({ sidebarFooter: footer, defaultCollapsed: true }))

    expect(screen.getByText('Rodapé compacto')).toBeInTheDocument()
    expect(screen.queryByText('Rodapé completo')).not.toBeInTheDocument()
  })

  it('has no sidebar footer unless one is given', () => {
    renderWithProviders(page())

    expect(screen.queryByText('Rodapé completo')).not.toBeInTheDocument()
  })

  it('hides the breadcrumb when the trail has a single item', () => {
    renderWithProviders(page())

    expect(screen.queryByRole('navigation', { name: 'Trilha de navegação' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Mudar para tema escuro' })).toBeInTheDocument()
  })

  it('starts with a skip link and puts the menu button before the sidebar in the focus order', async () => {
    const user = userEvent.setup()
    renderWithProviders(page())

    await user.tab()
    const skip = screen.getByRole('link', { name: 'Pular para o conteúdo' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', `#${screen.getByRole('main').id}`)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Recolher menu lateral' })).toHaveFocus()
  })

  it('lists the default routes and marks the current one', () => {
    renderWithProviders(page(), { route: '/getting-started' })
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })

    expect(within(nav).getByRole('link', { name: 'Primeiros passos' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Início' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Componentes' })).toBeInTheDocument()
  })

  it('appends page sections and marks the active one', () => {
    renderWithProviders(page({ pageSections, activePageSectionId: 'usage' }))
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })

    expect(within(nav).getByRole('list', { name: 'Nesta página' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: 'Uso' })).toHaveAttribute('aria-current', 'location')
    expect(within(nav).getByRole('link', { name: 'Introdução' })).not.toHaveAttribute('aria-current')
  })

  it('accepts custom navigation sections and brand', () => {
    renderWithProviders(page({ brand: 'Aurora', navigationSections: [{ id: 'x', title: 'Menu', items: [{ id: 'a', label: 'Painel', href: '/painel' }] }] }))
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })

    expect(within(nav).getByRole('link', { name: 'Painel' })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: 'Início' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Aurora/ })).toBeInTheDocument()
  })

  it('shows the brand mark with the name in the sidebar and keeps only the mark when collapsed', () => {
    const { unmount } = renderWithProviders(page())
    const brandLink = screen.getByRole('link', { name: 'Enchase' })

    expect(brandLink.querySelector('img')).toHaveAttribute('src', '/enchase-marca.svg')
    expect(brandLink.querySelector('img')).toHaveAttribute('alt', '')

    unmount()
    renderWithProviders(page({ defaultCollapsed: true }))

    const collapsedLink = screen.getByRole('link', { name: 'Enchase' })
    expect(collapsedLink.querySelector('img')).toHaveAttribute('src', '/enchase-marca.svg')
    expect(collapsedLink).toHaveTextContent('Enchase')
  })

  it('accepts a custom brand logo and falls back to the initial letter without one', () => {
    const { unmount } = renderWithProviders(page({ brand: 'Aurora', brandLogo: '/aurora.svg' }))

    expect(screen.getByRole('link', { name: 'Aurora' }).querySelector('img')).toHaveAttribute('src', '/aurora.svg')

    unmount()
    renderWithProviders(page({ brand: 'Aurora', brandLogo: '' }))

    const link = screen.getByRole('link', { name: /Aurora/ })
    expect(link.querySelector('img')).toBeNull()
    expect(link).toHaveTextContent('A')
  })

  it('collapses and expands from the app bar button, keeping the state in sync and controlling the sidebar', async () => {
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    renderWithProviders(page({ onCollapsedChange }))
    const button = screen.getByRole('button', { name: 'Recolher menu lateral' })

    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(button.getAttribute('aria-controls') as string)).toBeInTheDocument()
    expect(document.getElementById(button.getAttribute('aria-controls') as string)).toBe(screen.getByRole('navigation', { name: 'Navegação principal' }))

    await user.click(button)

    expect(onCollapsedChange).toHaveBeenLastCalledWith(true)
    const expand = screen.getByRole('button', { name: 'Expandir menu lateral' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: 'Componentes' })).toBeInTheDocument()

    await user.click(expand)

    expect(onCollapsedChange).toHaveBeenLastCalledWith(false)
  })

  it('restores the collapsed state from storage only when a storage key is given', () => {
    window.localStorage.setItem('layout-test', 'true')
    const { unmount } = renderWithProviders(page())

    expect(screen.getByRole('button', { name: 'Recolher menu lateral' })).toBeInTheDocument()

    unmount()
    renderWithProviders(page({ storageKey: 'layout-test' }))

    expect(screen.getByRole('button', { name: 'Expandir menu lateral' })).toBeInTheDocument()
    window.localStorage.clear()
  })

  it('stays collapsed when controlled and only reports the requested change', async () => {
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    renderWithProviders(page({ collapsed: true, onCollapsedChange }))

    await user.click(screen.getByRole('button', { name: 'Expandir menu lateral' }))

    expect(onCollapsedChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Expandir menu lateral' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows the menu-open icon while expanded and the hamburger once collapsed', async () => {
    const user = userEvent.setup()
    renderWithProviders(page())
    const banner = screen.getByRole('banner')

    expect(banner.querySelector('[data-slot="icon-swap-item"][data-state="active"] [data-icon="menu-open"]')).toBeInTheDocument()

    await user.click(within(banner).getByRole('button', { name: 'Recolher menu lateral' }))

    await waitFor(() => expect(banner.querySelector('[data-slot="icon-swap-item"][data-state="active"] [data-icon="menu"]')).toBeInTheDocument())
    expect(banner.querySelector('[data-slot="icon-swap-item"][data-state="active"] [data-icon="menu-open"]')).not.toBeInTheDocument()
  })

  it('no longer renders a collapse button inside the sidebar', () => {
    renderWithProviders(page())
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })

    expect(within(nav.parentElement as HTMLElement).queryByRole('button', { name: /menu lateral/ })).not.toBeInTheDocument()
  })

  it('derives the breadcrumb from the current route', () => {
    renderWithProviders(page(), { route: '/getting-started' })
    const trail = screen.getByRole('navigation', { name: 'Trilha de navegação' })

    expect(within(trail).getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/')
    expect(within(trail).getByText('Primeiros passos')).toHaveAttribute('aria-current', 'page')
  })

  it('adds the active page section to the derived breadcrumb', () => {
    renderWithProviders(page({ pageSections, activePageSectionId: 'usage' }), { route: '/components' })
    const trail = screen.getByRole('navigation', { name: 'Trilha de navegação' })

    expect(within(trail).getByRole('link', { name: 'Início' })).toBeInTheDocument()
    expect(within(trail).getByRole('link', { name: 'Componentes' })).toHaveAttribute('href', '/components')
    expect(within(trail).getByText('Uso')).toHaveAttribute('aria-current', 'page')
  })

  it('uses explicit breadcrumbs when provided', () => {
    renderWithProviders(
      page({
        breadcrumbs: [
          { id: 'a', label: 'Projetos', href: '/projetos' },
          { id: 'b', label: 'Aurora' }
        ]
      })
    )
    const trail = screen.getByRole('navigation', { name: 'Trilha de navegação' })

    expect(within(trail).getByRole('link', { name: 'Projetos' })).toBeInTheDocument()
    expect(within(trail).getByText('Aurora')).toHaveAttribute('aria-current', 'page')
    expect(within(trail).queryByText('Início')).not.toBeInTheDocument()
  })

  it('navigates through the provider from the brand', () => {
    const navigate = vi.fn()
    render(
      <ColorModeProvider defaultMode="light" storage={null}>
        <UIProvider navigate={navigate}>{page()}</UIProvider>
      </ColorModeProvider>
    )

    fireEvent.click(screen.getByRole('link', { name: 'Enchase' }))

    expect(navigate).toHaveBeenCalledWith('/')
  })

  it('derives the breadcrumbs from the current href of the provider, without a router', () => {
    render(
      <ColorModeProvider defaultMode="light" storage={null}>
        <UIProvider currentHref="/components" locale={ptBR}>{page()}</UIProvider>
      </ColorModeProvider>
    )
    const trail = screen.getByRole('navigation', { name: 'Trilha de navegação' })

    expect(within(trail).getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/')
    expect(within(trail).getByText('Componentes')).toHaveAttribute('aria-current', 'page')
  })

  it('hides the navigation and the app bar with hideNavbar', () => {
    renderWithProviders(page({ hideNavbar: true }))

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(page({ pageSections, activePageSectionId: 'intro' }))

    expect(await axe(container)).toHaveNoViolations()
  })
})

const layoutDrawerAdapter: DialogContractAdapter = {
  name: 'Layout mobile drawer',
  triggerName: 'Abrir menu',
  dialogName: 'Navegação mobile',
  render: () => page(),
  before: () => setViewportWidth(500)
}

describeDialogContract(layoutDrawerAdapter)

describe('Layout with sidebar (mobile)', () => {
  beforeEach(() => setViewportWidth(500))

  it('shows the app bar with the menu button, breadcrumb and theme toggle, and no permanent sidebar', () => {
    renderWithProviders(page(), { route: '/components' })
    const banner = screen.getByRole('banner')

    expect(within(banner).getByRole('button', { name: 'Abrir menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(within(banner).getByRole('navigation', { name: 'Trilha de navegação' })).toBeInTheDocument()
    expect(within(banner).getByRole('button', { name: 'Mudar para tema escuro' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Navegação principal' })).not.toBeInTheDocument()
  })

  it('wires the menu button state to the modal drawer', async () => {
    const user = userEvent.setup()
    renderWithProviders(page())
    const button = screen.getByRole('button', { name: 'Abrir menu' })

    await user.click(button)
    const dialog = await screen.findByRole('dialog', { name: 'Navegação mobile' })

    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAttribute('aria-haspopup', 'dialog')
    expect(button.getAttribute('aria-controls')).toBe(dialog.id)
  })

  it('closes the drawer after choosing a destination', async () => {
    const user = userEvent.setup()
    renderWithProviders(page())

    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    await user.click(await screen.findByRole('link', { name: 'Componentes' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('has no axe violations while the drawer is closed', async () => {
    const { container } = renderWithProviders(page())

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Layout with navbar option', () => {
  it('shows the classic navbar, with no sidebar, menu toggle or breadcrumb', () => {
    renderWithProviders(page({ navigation: 'navbar' }))

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Recolher menu lateral' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Trilha de navegação' })).not.toBeInTheDocument()
  })

  it('shows the configured navigation sections in the navbar and marks the current page', () => {
    renderWithProviders(page({ navigation: 'navbar', navigationSections: [{ id: 'x', items: [{ id: 'a', label: 'Painel', href: '/painel' }] }] }), { route: '/painel' })
    const nav = screen.getByRole('navigation', { name: 'Navegação principal', hidden: true })

    expect(within(nav).getByRole('link', { name: 'Painel', hidden: true })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).queryByRole('link', { name: 'Home', hidden: true })).not.toBeInTheDocument()
  })

  it('exposes banner, main and contentinfo landmarks', () => {
    renderWithProviders(page({ navigation: 'navbar' }))

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(page({ navigation: 'navbar' }))

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Layout actions', () => {
  const actions = (
    <>
      <ButtonLink href="/entrar">Entrar</ButtonLink>
      <Button>Criar conta</Button>
    </>
  )
  const follows = (first: Element, second: Element) => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
  const staticMarkup = (props: Partial<Parameters<typeof Layout>[0]>) => renderToStaticMarkup(<ColorModeProvider storage={null}>{page(props)}</ColorModeProvider>)

  it('puts them in the navbar, before the theme toggle, on a wide screen', () => {
    const { container } = renderWithProviders(page({ navigation: 'navbar', actions }))
    const cta = container.querySelector('[data-slot="navbar-cta"]') as HTMLElement
    const link = within(cta).getByRole('link', { name: 'Entrar' })

    expect(link).toHaveAttribute('href', '/entrar')
    expect(within(cta).getByRole('button', { name: 'Criar conta' })).toBeInTheDocument()
    expect(follows(cta, within(screen.getByRole('banner')).getByRole('button', { name: 'Mudar para tema escuro' }))).toBe(true)
    expect(screen.getAllByRole('link', { name: 'Entrar' })).toHaveLength(1)
  })

  it('moves them out of the bar and into the mobile drawer on a narrow screen', async () => {
    setViewportWidth(500)
    const user = userEvent.setup()
    const { container } = renderWithProviders(page({ navigation: 'navbar', actions }))

    expect(container.querySelector('[data-slot="navbar-cta"]')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const dialog = await screen.findByRole('dialog', { name: 'Navegação mobile' })
    const cta = dialog.querySelector('[data-slot="navbar-drawer-cta"]') as HTMLElement

    expect(within(cta).getByRole('link', { name: 'Entrar' })).toBeInTheDocument()
    expect(within(cta).getByRole('button', { name: 'Criar conta' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="navbar"]')?.contains(cta)).toBe(false)
  })

  it('puts them in the app bar, before the theme toggle, with the sidebar navigation', () => {
    for (const width of [1280, 500]) {
      setViewportWidth(width)
      const { container, unmount } = renderWithProviders(page({ actions }))
      const slotNode = container.querySelector('[data-slot="layout-header-actions"]') as HTMLElement
      const toggle = within(slotNode).getByRole('button', { name: 'Mudar para tema escuro' })

      expect(follows(within(slotNode).getByRole('link', { name: 'Entrar' }), toggle), String(width)).toBe(true)
      expect(follows(within(slotNode).getByRole('button', { name: 'Criar conta' }), toggle), String(width)).toBe(true)
      expect(slotNode.lastElementChild?.contains(toggle), String(width)).toBe(true)
      unmount()
    }
  })

  it('adds nothing to the markup when there are none', () => {
    const marker = <span id="only-action" />

    expect(staticMarkup({ actions: marker }).replace(renderToStaticMarkup(marker), '')).toBe(staticMarkup({}))
    expect(staticMarkup({ navigation: 'navbar', actions: marker })).toContain('navbar-cta')
    expect(staticMarkup({ navigation: 'navbar' })).not.toContain('navbar-cta')
    expect(staticMarkup({ navigation: 'navbar' })).not.toContain('only-action')

    const { container } = renderWithProviders(page())

    expect(container.querySelector('[data-slot="layout-header-actions"]')?.children).toHaveLength(1)
  })

  it('passes persistentActions to the navbar, where they stay in the bar on a narrow screen', () => {
    setViewportWidth(500)
    const { container } = renderWithProviders(page({ navigation: 'navbar', actions, persistentActions: <Button>Conta</Button> }))
    const bar = container.querySelector('[data-slot="navbar-bar"]') as HTMLElement

    expect(within(bar).getByRole('button', { name: 'Conta' })).toBeInTheDocument()
    expect(within(bar).queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument()
  })

  it('puts persistentActions in the app bar, after the actions and before the theme toggle', () => {
    const { container } = renderWithProviders(page({ actions, persistentActions: <Button>Conta</Button> }))
    const slotNode = container.querySelector('[data-slot="layout-header-actions"]') as HTMLElement
    const account = within(slotNode).getByRole('button', { name: 'Conta' })

    expect(follows(within(slotNode).getByRole('button', { name: 'Criar conta' }), account)).toBe(true)
    expect(follows(account, within(slotNode).getByRole('button', { name: 'Mudar para tema escuro' }))).toBe(true)
  })

  it('has no axe violations with a link and a button as actions', async () => {
    for (const navigation of ['sidebar', 'navbar'] as const) {
      const { container, unmount } = renderWithProviders(page({ navigation, actions }))

      expect(await axe(container), navigation).toHaveNoViolations()
      unmount()
    }
  })
})

describe('Layout with a translucent top bar', () => {
  const marked = (container: HTMLElement) => [...container.querySelectorAll('[data-translucent]')].map((element) => element.getAttribute('data-slot'))

  it('leaves the top bar of both navigations opaque by default', () => {
    for (const navigation of ['sidebar', 'navbar'] as const) {
      const { container, unmount } = renderWithProviders(page({ navigation }))

      expect(marked(container), navigation).toEqual([])
      unmount()
    }
  })

  it('makes the app bar translucent with the sidebar navigation', () => {
    const { container } = renderWithProviders(page({ translucent: true }))

    expect(marked(container)).toEqual(['layout-header'])
    expect(screen.getByRole('banner')).toHaveAttribute('data-translucent', '')
  })

  it('makes the navbar translucent with the navbar navigation', () => {
    const { container } = renderWithProviders(page({ navigation: 'navbar', translucent: true }))

    expect(marked(container)).toEqual(['navbar'])
    expect(screen.getByRole('banner')).toHaveAttribute('data-translucent', '')
  })

  it('follows the app bar in the narrow layout too, where the sidebar becomes a drawer', () => {
    setViewportWidth(500)
    const { container } = renderWithProviders(page({ translucent: true }))

    expect(marked(container)).toEqual(['layout-header'])
  })

  it('does not render a bar to mark when the navigation is hidden', () => {
    const { container } = renderWithProviders(page({ translucent: true, hideNavbar: true }))

    expect(marked(container)).toEqual([])
  })

  it('does not hand the prop to the root of the Layout', () => {
    const { container } = renderWithProviders(page({ translucent: true }))

    expect(container.querySelector('[data-slot="layout"]')).not.toHaveAttribute('translucent')
  })

  it('has no axe violations in either navigation', async () => {
    for (const navigation of ['sidebar', 'navbar'] as const) {
      const { container, unmount } = renderWithProviders(page({ navigation, translucent: true }))

      expect(await axe(container), navigation).toHaveNoViolations()
      unmount()
    }
  })
})

describe('Layout with an item with exact', () => {
  const english = (exact: boolean | undefined) => [
    {
      id: 'en',
      items: [
        { id: 'home', label: 'Home', href: '/en', exact },
        { id: 'theme', label: 'Theme', href: '/en/theme' }
      ]
    }
  ]

  const menu = (name: string) => within(screen.getByRole('navigation', { name: 'Navegação principal' })).getByRole('link', { name }).getAttribute('aria-current')

  it('marks only the real page in the menu when the item with exact is the root of the pages inside it', () => {
    renderWithProviders(page({ navigationSections: english(true) }), { route: '/en/theme' })

    expect(menu('Home')).toBeNull()
    expect(menu('Theme')).toBe('page')
  })

  it.each(['/en', '/en/', '/en?x=1', '/en#y'])('marks the item with exact in the menu on its own route, as %s', (route) => {
    renderWithProviders(page({ navigationSections: english(true) }), { route })

    expect(menu('Home')).toBe('page')
    expect(menu('Theme')).toBeNull()
  })

  it('keeps marking an item without exact in the menu on the pages inside it', () => {
    renderWithProviders(page({ navigationSections: english(undefined) }), { route: '/en/theme' })

    expect(menu('Home')).toBe('page')
    expect(menu('Theme')).toBe('page')
  })

  it('puts the item with exact before the page in the breadcrumb, as the home at / is, and draws no trail on its own route', () => {
    const { unmount } = renderWithProviders(page({ navigationSections: english(true) }), { route: '/en/theme' })
    const trail = () => screen.queryByRole('navigation', { name: 'Trilha de navegação' })

    expect(within(trail() as HTMLElement).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/en')
    expect(within(trail() as HTMLElement).getByText('Theme')).toHaveAttribute('aria-current', 'page')
    unmount()
    renderWithProviders(page({ navigationSections: english(true) }), { route: '/en' })

    expect(trail()).not.toBeInTheDocument()
  })
})