import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { renderApp, renderSite } from './renderSite.tsx'
import { leftInPortuguese, visibleTexts } from './visibleTexts.ts'

import { en as enLocale } from '@locales/en.ts'
import en from '@demo/pages/landing/texts/en.tsx'
import ptBR from '@demo/pages/landing/texts/pt-BR.tsx'
import { rows } from '@demo/pages/landing/subcomponentes/Marquee/defaultData.ts'
import { defaultLook, version } from '@demo/pages/landing/defaultData.ts'
import { highlight } from '@demo/components/CodeBlock/highlight.ts'
import { docsUrl, repositoryUrl } from '@demo/defaultData.ts'
import Landing from '@demo/pages/landing/index.tsx'

import type { Language } from '@demo/language.ts'
import type { LandingTexts } from '@demo/pages/landing/texts/pt-BR.tsx'

const visit = (address: string) => window.history.replaceState(null, '', address)

const renderLanding = (language: Language = 'en', onLookChange = vi.fn()) => {
  const texts = language === 'en' ? en : ptBR

  return { ...renderSite(<Landing look={defaultLook} onLookChange={onLookChange} />, { language, page: 'home', texts, locale: language === 'en' ? enLocale : undefined, toasts: true }), onLookChange }
}

const group = (name: string) => screen.getByRole('radiogroup', { name })

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

const headline = 'Polished React components for your product'

afterEach(() => {
  visit('/')
  document.documentElement.lang = 'pt-BR'
  vi.restoreAllMocks()
})

describe('Landing page in English', () => {
  it('shows the headline, the sections and the document title in English', () => {
    renderLanding()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(headline)
    expect(document.title).toBe('Enchase · Accessible React components')

    const names = [headline, '48 components, one import', 'The boring work is already done', 'One kit, five looks. Switch now.', 'From install to your first button in three steps', 'Before you install', 'Install it and build your first screen today']

    for (const name of names) expect(screen.getByRole('region', { name })).toBeInTheDocument()
  })

  it('has no axe violations and never skips a heading level', async () => {
    const { container } = renderLanding()
    const levels = headingLevels()

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(levels.filter((level, index) => index > 0 && level - levels[index - 1] > 1)).toEqual([])
    expect(await axe(container)).toHaveNoViolations()
  }, 30000)

  it('has the landmarks and the menu in English, and links each item to a section that exists', () => {
    const { container } = renderLanding()
    const menu = screen.getByRole('navigation', { name: 'Main navigation' })

    expect(screen.getByRole('link', { name: 'Skip to content' })).toBeInTheDocument()
    expect(within(menu).getByRole('link', { name: 'Features' })).toHaveAttribute('href', '#recursos')
    expect(within(menu).getByRole('link', { name: 'Live demo' })).toHaveAttribute('href', '#playground')
    expect(within(menu).getByRole('link', { name: 'Theme' })).toHaveAttribute('href', '/en/theme')

    for (const link of within(menu).getAllByRole('link')) {
      const href = link.getAttribute('href') ?? ''

      if (href.startsWith('#')) expect(container.querySelector(href)).not.toBeNull()
    }
  })

  it('offers the Portuguese page and does not say the page is untranslated', () => {
    renderLanding()

    expect(screen.getByRole('link', { name: 'Português' })).toHaveAttribute('href', '/')
    expect(screen.queryByText(/has not been translated/)).not.toBeInTheDocument()
  })

  it('announces the version and links the news and the theme builder in English', () => {
    renderLanding()

    expect(screen.getByText(`New in ${version}`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Tables with thousands of rows/ })).toHaveAttribute('href', '/en/news')
    expect(screen.getByRole('link', { name: 'Open the theme builder' })).toHaveAttribute('href', '/en/theme')
  })

  it('links the documentation and the repository, and says the repository opens in a new tab', () => {
    renderLanding()

    expect(screen.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', docsUrl)
    expect(screen.getByRole('link', { name: 'View on GitHub (opens in a new tab)' })).toHaveAttribute('href', repositoryUrl)
  })
})

describe('Landing interactions in English', () => {
  it('asks for the look that the controls pick', async () => {
    const user = userEvent.setup()
    const { onLookChange } = renderLanding()

    await user.click(within(group('Style')).getByRole('radio', { name: 'Workbench' }))
    await user.click(within(group('Brand color')).getByRole('radio', { name: 'Green' }))
    await user.click(within(group('Corners')).getByRole('radio', { name: 'Soft' }))
    await user.click(screen.getByRole('switch', { name: 'Compact density' }))
    await user.click(within(group('Paint this page')).getByRole('radio', { name: 'Violet' }))

    expect(onLookChange.mock.calls.map(([look]) => look)).toEqual([
      { ...defaultLook, style: 'workbench' },
      { ...defaultLook, brand: '#0F766E' },
      { ...defaultLook, shape: 'soft' },
      { ...defaultLook, compact: true },
      { ...defaultLook, brand: '#7C3AED' }
    ])
  }, 30000)

  it('moves the divider and says where it is in English', async () => {
    renderLanding()

    const divider = screen.getByRole('slider', { name: 'Split between the light and the dark theme' })

    await waitFor(() => expect(divider).toHaveAttribute('aria-valuetext', '52% in the light theme, 48% in the dark'))

    fireEvent.change(divider, { target: { value: '30' } })

    expect(divider).toHaveAttribute('aria-valuetext', '30% in the light theme, 70% in the dark')
    expect(screen.getByRole('img', { name: /Preview of a dashboard built only with Enchase components/ })).toBeInTheDocument()
  })

  it('draws the fake app in English for the people who see it', () => {
    const { container } = renderLanding()
    const pane = container.querySelector('[data-theme="light"]') as HTMLElement

    for (const text of ['Overview', 'Recent deploys', 'Plan usage', 'New service', 'Revenue this month', 'Administrator', 'atlas-web is live']) expect(within(pane).getAllByText(text).length).toBeGreaterThan(0)
  })

  it('pauses and resumes the strip, and releases and resets the springs', async () => {
    const user = userEvent.setup()

    renderLanding()

    const strip = screen.getByRole('region', { name: '48 components, one import' })

    await user.click(within(strip).getByRole('button', { name: 'Pause the animation' }))

    expect(strip).toHaveAttribute('data-paused')

    await user.click(within(strip).getByRole('button', { name: 'Resume the animation' }))

    expect(strip).not.toHaveAttribute('data-paused')

    await user.click(screen.getByRole('button', { name: 'Release the springs' }))

    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
  }, 30000)

  it('switches the color mode from the features grid', async () => {
    const user = userEvent.setup()

    renderLanding()

    await user.click(within(group('Color mode of the page')).getByRole('radio', { name: 'Dark' }))

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  }, 30000)

  it('runs the example form, the notice and the dialog of the playground in English', async () => {
    const user = userEvent.setup()

    renderLanding()

    await user.type(screen.getByRole('textbox', { name: /Full name/ }), 'Ana')
    await user.type(screen.getByRole('textbox', { name: /Email/ }), 'ana@example.com')
    await user.type(screen.getByLabelText(/Password/), 'secret')
    await user.click(screen.getByRole('checkbox', { name: /I have read and accept the terms of use/ }))
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Account created. This is only an example: nothing was sent.')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Data' }))

    const table = screen.getByRole('table', { name: 'Projects in progress' })

    expect(within(table).getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['Project', 'Status', 'Progress', 'Owner'])
    expect(within(table).getByRole('progressbar', { name: 'Progress of Boreal' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Alerts and dialogs' }))
    await user.click(screen.getByRole('button', { name: 'Show notification' }))

    expect(await screen.findByText('Three people are viewing this project')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open dialog' }))

    const dialog = await screen.findByRole('dialog', { name: 'Publish version 2.4?' })

    await user.click(within(dialog).getByRole('button', { name: 'Publish' }))

    expect(await screen.findByText('Version 2.4 published')).toBeInTheDocument()
  }, 30000)

  it('runs the actions menu of the keyboard demo in English', async () => {
    const user = userEvent.setup()

    renderLanding()

    await user.click(screen.getByRole('button', { name: 'Actions' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Share' }))

    expect(await screen.findByText('Share: this is only an example.')).toBeInTheDocument()
  }, 30000)

  it('opens an answer of the questions in English', async () => {
    const user = userEvent.setup()

    renderLanding()

    await user.click(screen.getByRole('button', { name: 'Which browsers are supported?' }))

    expect(screen.getByText(/Chrome and Edge 120, Firefox 129 and Safari 17.5 and later/)).toBeVisible()
  }, 30000)

  it('writes the code samples with English names, and the live button follows', () => {
    renderLanding()

    const region = screen.getByRole('region', { name: 'From install to your first button in three steps' })

    expect(within(region).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual(['Install', 'Wrap the app', 'Use it. And change it with plain CSS'])
    expect(screen.getByLabelText('Save.tsx', { selector: 'pre' })).toHaveTextContent('<Button className={styles.save}>Save</Button>')
    expect(screen.getByLabelText('styles.module.css', { selector: 'pre' })).toHaveTextContent('.save {')
    expect(screen.getByLabelText('Your stylesheet', { selector: 'pre' })).toHaveTextContent('.save {')
    expect(screen.getByLabelText('Your markup, our behavior', { selector: 'pre' })).toHaveTextContent("<button {...tabs.getTabProps('one')}>One</button>")
    expect(within(region).getByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/salvar|Salvar/i)
  })

  it('keeps every character of the English code when it colors the tokens', () => {
    for (const { blocks } of en.steps.items) {
      for (const { code, language } of blocks) {
        expect(
          highlight(code, language)
            .map(({ text }) => text)
            .join('')
        ).toBe(code)
      }
    }
  })

  it('has the same code, besides the sample names, in both languages', () => {
    const codes = (texts: LandingTexts) => texts.steps.items.flatMap(({ blocks }) => blocks.map(({ code }) => code.replace(/salvar/g, 'save').replace(/Salvar/g, 'Save')))

    expect(codes(en)).toEqual(codes(ptBR))
  })
})

const properNouns = ['Enchase', 'GitHub', 'npm', 'Next.js', 'Vite', 'Remix', 'Astro', 'TanStack Start', 'Material 2', 'Material 3', 'shadcn', 'Workbench', 'Server Components']

const keyNames = ['Tab', 'Home', 'End', 'Enter', 'Esc']

const sameInBothLanguages = ['Framework', 'Branch', 'Terminal', 'Individual', 'São Paulo', 'Frankfurt', 'kB']

const inventedNames = ['Atlas', 'Boreal', 'Cometa', 'Delta', 'Ana Ribeiro', 'Caio Lima', 'Bia Santos', 'Davi Moura', 'AR', 'CL', 'BS', 'DM', 'atlas-web', 'atlas-api', 'atlas-docs', 'atlas-jobs', 'sa-east-1', 'main']

const tokenNames = ['gentle', 'snappy', 'bouncy']

const codeAndFileNames = ['npm install enchase', 'npx enchase eject Button Tabs', 'main.tsx', 'styles.module.css', "'use client'", 'enchase/styles.css', 'enchase/styles.layer.css', 'enchase/css/button.css', 'css', 'tsx', 'bash']

const allowed = [...properNouns, ...keyNames, ...sameInBothLanguages, ...inventedNames, ...tokenNames, ...codeAndFileNames, ...rows.flat()]

describe('Landing page left in Portuguese', () => {
  const exercise = async (language: Language) => {
    const user = userEvent.setup()
    const texts = language === 'en' ? en : ptBR
    const found = new Set<string>()
    const collect = () => visibleTexts().forEach((text) => found.add(text))
    const names = texts.showcase.tabs
    const session = renderLanding(language)

    collect()

    for (const tab of [names.data, names.feedback, names.form]) {
      await user.click(screen.getByRole('tab', { name: tab }))
      collect()
    }

    await user.click(screen.getByRole('tab', { name: names.feedback }))
    await user.click(screen.getByRole('button', { name: texts.showcase.feedback.notify }))
    await screen.findByText(texts.showcase.feedback.notification)
    await user.click(screen.getByRole('button', { name: texts.showcase.feedback.open }))
    await screen.findByRole('dialog', { name: texts.showcase.feedback.dialogTitle })
    collect()
    await user.keyboard('{Escape}')

    await user.click(screen.getByRole('button', { name: texts.bento.keyboard.actions }))
    await screen.findByRole('menuitem', { name: texts.bento.keyboard.items.share })
    collect()
    await user.keyboard('{Escape}')

    await user.click(screen.getByRole('button', { name: texts.marquee.pause }))
    await user.click(screen.getByRole('button', { name: texts.bento.motion.release }))
    await user.click(within(screen.getByRole('radiogroup', { name: texts.bento.mode.label })).getByRole('radio', { name: texts.bento.mode.dark }))
    collect()

    await user.click(screen.getByRole('button', { name: texts.faq.items[0].title }))
    collect()

    session.unmount()

    return found
  }

  it('has no text of the English page that is the same as the Portuguese page, besides names and code', async () => {
    const portuguese = await exercise('pt-BR')
    const english = await exercise('en')

    expect(english.size).toBeGreaterThan(100)
    expect(leftInPortuguese(portuguese, english, allowed)).toEqual([])
  }, 60000)
})

describe('Landing page in the site, in English', () => {
  it('opens at the English address with no notice and with the language of the document', async () => {
    visit('/en')
    await renderApp()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(headline)
    expect(screen.queryByText('This page has not been translated yet')).not.toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe('Enchase · Accessible React components')
    expect(screen.getByLabelText('The theme you are looking at')).toHaveTextContent('style: shadcn')
  }, 30000)

  it('goes to the theme builder in English and keeps the look on the way', async () => {
    const user = userEvent.setup()

    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    visit('/en')
    await renderApp()

    await user.click(within(group('Corners')).getByRole('radio', { name: 'Square' }))
    await user.click(screen.getByRole('link', { name: 'Open the theme builder' }))

    expect(window.location.pathname).toBe('/en/theme')
    expect(await screen.findByRole('heading', { level: 1, name: 'Build the theme of your app' }, { timeout: 5000 })).toBeInTheDocument()
    expect(window.location.search).toBe('?cantos=square')
  }, 30000)

  it('switches to Portuguese from the language link and back', async () => {
    const user = userEvent.setup()

    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    window.localStorage.clear()
    visit('/en')
    await renderApp()

    await user.click(screen.getByRole('link', { name: 'Português' }))

    expect(window.location.pathname).toBe('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Componentes React lapidados para o seu produto' }, { timeout: 5000 })).toBeInTheDocument()
    expect(document.title).toBe('Enchase · Componentes React acessíveis')
  }, 30000)
})
