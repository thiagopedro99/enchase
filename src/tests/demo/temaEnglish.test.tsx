import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { renderApp, renderSite } from './renderSite.tsx'
import { leftInPortuguese, visibleTexts } from './visibleTexts.ts'

import { en as enLocale } from '@locales/en.ts'
import en from '@demo/pages/tema/texts/en.tsx'
import ptBR from '@demo/pages/tema/texts/pt-BR.tsx'
import { defaultLook } from '@demo/pages/landing/defaultData.ts'
import Tema from '@demo/pages/tema/index.tsx'

import type { Look } from '@demo/pages/landing/types.ts'
import type { Language } from '@demo/language.ts'

const visit = (address: string) => window.history.replaceState(null, '', address)

const custom: Look = { style: 'workbench', brand: '#BE123C', shape: 'pill', font: 'serif', compact: true }

const search = '?estilo=workbench&cor=BE123C&cantos=pill&fonte=serif&densidade=compacta'

const renderPage = (look = defaultLook, onLookChange = vi.fn(), language: Language = 'en') => {
  const route = language === 'en' ? '/en/theme' : '/tema'

  return { ...renderSite(<Tema look={look} onLookChange={onLookChange} />, { route, language, page: 'theme', texts: language === 'en' ? en : ptBR, locale: language === 'en' ? enLocale : undefined, toasts: true }), onLookChange }
}

const code = () => screen.getByLabelText('The theme in your app', { selector: 'pre' })

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

afterEach(() => {
  visit('/')
  document.documentElement.lang = 'pt-BR'
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Theme builder page in English', () => {
  it('shows the controls, the preview, the contrast and the code in English', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Build the theme of your app')
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Settings', 'Preview', 'Contrast', 'Code'])
    expect(document.title).toBe('Theme builder · Enchase')
    expect(code()).toHaveTextContent('style: shadcn')
    expect(screen.getByRole('tablist', { name: 'Component examples' })).toBeInTheDocument()
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Form', 'Data', 'Alerts and dialogs'])
  })

  it('offers the Portuguese page and does not say the page is untranslated', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Português' })).toHaveAttribute('href', '/tema')
    expect(screen.queryByText(/has not been translated/)).not.toBeInTheDocument()
  })

  it('never skips a heading level and has no axe violations', async () => {
    const { container } = renderPage(custom)

    headingLevels().forEach((level, index, levels) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1))
    expect(await axe(container)).toHaveNoViolations()
  }, 30000)

  it('asks for each choice and keeps the rest of the look', async () => {
    const user = userEvent.setup()
    const { onLookChange } = renderPage()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Style' })).getByRole('radio', { name: 'Material 3' }))
    await user.click(within(screen.getByRole('radiogroup', { name: 'Brand color' })).getByRole('radio', { name: 'Green' }))
    await user.click(within(screen.getByRole('radiogroup', { name: 'Corners' })).getByRole('radio', { name: 'Square' }))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Font' }), 'Serif')
    await user.click(screen.getByRole('switch', { name: 'Compact density' }))

    expect(onLookChange.mock.calls.map(([look]) => look)).toEqual([
      { ...defaultLook, style: 'material3' },
      { ...defaultLook, brand: '#0F766E' },
      { ...defaultLook, shape: 'square' },
      { ...defaultLook, font: 'serif' },
      { ...defaultLook, compact: true }
    ])
  }, 30000)

  it('takes a color typed by hand only when it is one, and says what is wrong in English', async () => {
    const user = userEvent.setup()
    const { onLookChange } = renderPage()
    const field = screen.getByRole('textbox', { name: 'Other color' })

    await user.type(field, '#12')

    expect(onLookChange).not.toHaveBeenCalled()
    expect(field).toBeInvalid()
    expect(screen.getByText(/Use a hex value, like #0F766E/)).toBeInTheDocument()

    await user.type(field, '3')

    expect(onLookChange).toHaveBeenLastCalledWith({ ...defaultLook, brand: '#123' })
  }, 30000)

  it('takes the color of the picker of the browser', () => {
    const { onLookChange } = renderPage()

    fireEvent.change(screen.getByLabelText('Color picker'), { target: { value: '#7c3aed' } })

    expect(onLookChange).toHaveBeenCalledWith({ ...defaultLook, brand: '#7c3aed' })
  })

  it('says the accent that the theme ends up with in each mode, with and without a brand color', () => {
    const first = renderPage({ ...defaultLook, brand: '#ffff00' })

    expect(screen.getByText(/the library adjusts the requested color/).closest('p')).toHaveTextContent('The accent is #676700 in light mode and #CCCE80 in dark mode: the library adjusts the requested color so the text stays readable.')

    first.unmount()
    renderPage()

    expect(screen.getByText(/Without a brand color, the accent is the style's own/).closest('p')).toHaveTextContent(/in light mode and #[0-9A-F]{6} in dark mode\.$/i)
  })

  it('goes back to the default look, and has nothing to go back to when it is already there', async () => {
    const user = userEvent.setup()
    const first = renderPage()

    expect(screen.getByRole('button', { name: 'Back to default' })).toBeDisabled()

    first.unmount()

    const { onLookChange } = renderPage(custom)

    await user.click(screen.getByRole('button', { name: 'Back to default' }))

    expect(onLookChange).toHaveBeenCalledWith(defaultLook)
  }, 30000)

  it('switches the color mode and says which mode the contrast is measured in', async () => {
    const user = userEvent.setup()

    renderPage(custom)

    expect(screen.getByText('Light mode')).toBeInTheDocument()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Color mode' })).getByRole('radio', { name: 'Dark' }))

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(screen.getByText('Dark mode')).toBeInTheDocument()
    expect(screen.getByText(/in dark mode\.$/)).toBeInTheDocument()
  }, 30000)

  it('checks the contrast of the theme in both modes and lists the main pairs in English', () => {
    renderPage(custom)

    const table = screen.getByRole('table', { name: 'Main color pairs' })

    expect(screen.getByText('Theme validated')).toBeInTheDocument()
    expect(screen.getByText(/All 152 color pairs that the library checks pass the minimum/)).toBeInTheDocument()
    expect(within(table).getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['Color pair', 'Ratio', 'Minimum', 'Result'])
    expect(within(table).getAllByRole('rowheader').map((header) => header.textContent)).toContain('Text on the primary button')
    expect(within(table).getAllByText('Passed')).toHaveLength(7)
    expect(within(table).queryByText('Failed')).not.toBeInTheDocument()
    expect(within(table).getAllByRole('cell').some((cell) => /^\d+\.\d{2}:1$/.test(cell.textContent ?? ''))).toBe(true)
  })

  it('writes the plural of the contrast warning in English', () => {
    expect(en.contrast.warning(1, 152)).toBe('1 color pair is below the minimum, out of 152 checked in both modes.')
    expect(en.contrast.warning(3, 152)).toBe('3 color pairs are below the minimum, out of 152 checked in both modes.')
    expect(ptBR.contrast.warning(1, 152)).toBe('1 par de cores fica abaixo do mínimo, de 152 conferidos nos dois modos.')
    expect(ptBR.contrast.warning(3, 152)).toBe('3 pares de cores ficam abaixo do mínimo, de 152 conferidos nos dois modos.')
  })

  it('writes the code of the look, with the font and the density', () => {
    renderPage(custom)

    expect(code()).toHaveTextContent("import { workbench } from 'enchase/styles/workbench'")
    expect(code()).toHaveTextContent("brand: '#BE123C'")
    expect(code()).toHaveTextContent('<html data-density="compact">')
  })

  it('copies the link of the theme and the css of the theme, and says so in English', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn(() => Promise.resolve())

    renderPage(custom)
    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(writeText)

    expect(screen.getByRole('textbox', { name: 'Address' })).toHaveValue(`${window.location.origin}/en/theme${search}`)

    await user.click(screen.getByRole('button', { name: 'Copy the link' }))

    expect(writeText).toHaveBeenLastCalledWith(`${window.location.origin}/en/theme${search}`)
    expect(await screen.findByText('Link copied')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copy the CSS' }))

    expect(await screen.findByText('Theme CSS copied')).toBeInTheDocument()
    expect(String(writeText.mock.lastCall)).toContain("--enchase-font-primary: Georgia, 'Times New Roman', serif")
  }, 30000)

  it('says the copy failed in English', async () => {
    const user = userEvent.setup()

    renderPage()
    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(() => Promise.reject(new Error('denied')))

    await user.click(screen.getByRole('button', { name: 'Copy the link' }))

    expect(await screen.findByText('Could not copy. Select the text and copy it.')).toBeInTheDocument()
  }, 30000)

  it('hands the css of the theme as a file with the same name in both languages', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi.fn((blob: Blob) => `blob:${blob.type}:${blob.size}`)
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('enchase-theme.css')
    })

    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }))
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Download enchase-theme.css' }))

    expect(click).toHaveBeenCalledTimes(1)
  }, 30000)
})

describe('Theme builder in the site, in English', () => {
  it('opens on the same look as the Portuguese address, with the same parameters', async () => {
    visit(`/en/theme${search}`)
    await renderApp()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Build the theme of your app')
    expect(screen.queryByText('This page has not been translated yet')).not.toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(code()).toHaveTextContent('style: workbench')
    expect(screen.getByRole('textbox', { name: 'Other color' })).toHaveValue('#BE123C')
    expect(document.documentElement.dataset.density).toBe('compact')
    expect(screen.getByRole('link', { name: 'Português' })).toHaveAttribute('href', `/tema${search}`)
  }, 30000)

  it('keeps the address in step with the choices, with the parameters of the Portuguese address', async () => {
    const user = userEvent.setup()

    visit('/en/theme')
    await renderApp()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Corners' })).getByRole('radio', { name: 'Pill' }))

    expect(window.location.pathname).toBe('/en/theme')
    expect(window.location.search).toBe('?cantos=pill')

    await user.click(screen.getByRole('button', { name: 'Back to default' }))

    expect(window.location.search).toBe('')
  }, 30000)
})

const allowed: (string | RegExp)[] = [
  'Enchase',
  'Material 2',
  'Material 3',
  'shadcn',
  'Workbench',
  'Atlas',
  'Boreal',
  'Cometa',
  'Delta',
  'Ana Ribeiro',
  'Caio Lima',
  'Bia Santos',
  'Davi Moura',
  'AR',
  'CL',
  'BS',
  'DM',
  'Individual',
  'enchase/theme.css',
  'ColorModeProvider',
  'GitHub',
  'npm',
  'tsx',
  /^#[0-9a-f]{3,8}$/i
]

describe('Theme builder page left in Portuguese', () => {
  const exercise = async (language: Language) => {
    const user = userEvent.setup()
    const texts = language === 'en' ? en : ptBR
    const found = new Set<string>()
    const collect = () => visibleTexts().forEach((text) => found.add(text))
    const names = texts.showcase.tabs

    const first = renderPage(custom, vi.fn(), language)

    collect()

    for (const tab of [names.data, names.feedback, names.form]) {
      await user.click(screen.getByRole('tab', { name: tab }))
      collect()
    }

    await user.click(screen.getByRole('tab', { name: names.feedback }))
    await user.click(screen.getByRole('button', { name: texts.showcase.feedback.open }))
    await screen.findByRole('dialog', { name: texts.showcase.feedback.dialogTitle })
    collect()
    await user.keyboard('{Escape}')

    await user.type(screen.getByRole('textbox', { name: texts.controls.other }), '{Backspace}{Backspace}')
    collect()

    await user.click(within(screen.getByRole('radiogroup', { name: texts.controls.mode })).getByRole('radio', { name: texts.controls.modes.dark }))
    collect()

    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(() => Promise.resolve())
    await user.click(screen.getByRole('button', { name: texts.output.copyLink }))
    await screen.findByText(texts.output.linkCopied)
    await user.click(screen.getByRole('button', { name: texts.output.copyCss }))
    await screen.findByText(texts.output.cssCopied)
    collect()

    first.unmount()

    const second = renderPage(defaultLook, vi.fn(), language)

    collect()
    second.unmount()

    return found
  }

  it('has no text of the English page that is the same as the Portuguese page, besides names and code', async () => {
    const portuguese = await exercise('pt-BR')
    const english = await exercise('en')

    expect(english.size).toBeGreaterThan(80)
    expect(leftInPortuguese(portuguese, english, allowed)).toEqual([])
  }, 60000)
})
