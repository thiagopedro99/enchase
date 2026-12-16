import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import { Sidebar } from '@components/common/Sidebar/index.tsx'
import Layout from '@components/layout/index.tsx'
import { demoSections } from '@tests/shared/fixtures/layoutBranding.tsx'
import { regionViolations } from '../../support/axe.ts'
import { renderInBrowser } from '../../support/harness.tsx'

import type { LayoutProps } from '@components/layout/types.ts'

const layout = (props: Partial<LayoutProps> = {}) => (
  <Layout pageTitle="Teste" brand="Enchase" navigationSections={demoSections} sidebarFooter={<span>Conta</span>} {...props}>
    <h1>Conteúdo</h1>
    <p>Texto da página.</p>
  </Layout>
)

const part = (name: string) => document.querySelector(`[data-slot="${name}"]`) as HTMLElement

afterEach(() => page.viewport(1280, 800))

describe('the landmarks of a whole page in a real browser', () => {
  it('leaves nothing of the layout outside a landmark with the permanent sidebar on a wide viewport', async () => {
    await page.viewport(1440, 900)
    renderInBrowser(layout())

    expect(await regionViolations()).toEqual([])
    expect(part('sidebar-header').closest('nav')).toBe(part('sidebar'))
    expect(part('sidebar-footer').closest('nav')).toBe(part('sidebar'))
    expect(part('layout-skip-link')).not.toBeNull()
  })

  it('keeps the collapsed sidebar, with its compact brand and footer, inside the landmark', async () => {
    await page.viewport(1440, 900)
    renderInBrowser(layout({ defaultCollapsed: true }))

    await expect.poll(() => part('sidebar').getAttribute('data-state')).toBe('collapsed')
    expect(await regionViolations()).toEqual([])
    expect(part('sidebar-header').closest('nav')).toBe(part('sidebar'))
  })

  it('leaves nothing of a standalone permanent sidebar outside a landmark, with its header, footer and collapse button', async () => {
    await page.viewport(1440, 900)
    renderInBrowser(
      <>
        <Sidebar sections={demoSections} header={<strong>Enchase</strong>} footer={<span>Conta</span>} onToggleCollapsed={vi.fn()} />
        <main>
          <h1>Conteúdo</h1>
        </main>
      </>
    )

    expect(await regionViolations()).toEqual([])
    expect(part('sidebar-collapse-button').closest('nav')).toBe(part('sidebar'))
  })

  it('leaves nothing outside a landmark on a narrow viewport with the drawer open', async () => {
    await page.viewport(600, 800)
    renderInBrowser(layout({ defaultOpen: true }))

    await expect.element(page.getByRole('dialog')).toBeVisible()
    expect(document.querySelector('[data-slot="sidebar"][data-variant="permanent"]')).toBeNull()
    expect(await regionViolations()).toEqual([])
  })

  it('leaves nothing outside a landmark on a narrow viewport with the drawer closed', async () => {
    await page.viewport(600, 800)
    renderInBrowser(layout())

    await expect.element(page.getByRole('button', { name: 'Abrir menu' })).toBeVisible()
    expect(await regionViolations()).toEqual([])
  })
})
