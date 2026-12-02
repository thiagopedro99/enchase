import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { renderApp, renderSite } from './renderSite.tsx'

import { snippetOf } from '@demo/pages/landing/subcomponentes/Playground/defaultData.ts'
import { defaultLook, themeOf } from '@demo/pages/landing/defaultData.ts'
import { lookOf, searchOf } from '@demo/pages/tema/defaultData.ts'
import ptBR from '@demo/pages/tema/texts/pt-BR.tsx'
import Tema from '@demo/pages/tema/index.tsx'

import type { Look } from '@demo/pages/landing/types.ts'

const visit = (address: string) => window.history.replaceState(null, '', address)

const custom: Look = { style: 'workbench', brand: '#BE123C', shape: 'pill', font: 'serif', compact: true }

const customAddress = '/tema?estilo=workbench&cor=BE123C&cantos=pill&fonte=serif&densidade=compacta'

const renderPage = (look = defaultLook, onLookChange = vi.fn()) => ({ ...renderSite(<Tema look={look} onLookChange={onLookChange} />, { route: '/tema', texts: ptBR, page: 'theme', toasts: true }), onLookChange })

const code = () => screen.getByLabelText('O tema no seu app', { selector: 'pre' })

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

afterEach(() => {
  visit('/')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Address of a theme', () => {
  it('writes only what differs from the default look', () => {
    expect(searchOf(defaultLook)).toBe('')
    expect(searchOf(custom)).toBe('?estilo=workbench&cor=BE123C&cantos=pill&fonte=serif&densidade=compacta')
    expect(searchOf({ ...defaultLook, brand: 'rgb(15, 118, 110)' })).toBe('?cor=rgb%2815%2C+118%2C+110%29')
  })

  it('reads back the look that it wrote', () => {
    expect(lookOf(searchOf(custom))).toEqual(custom)
    expect(lookOf(searchOf({ ...defaultLook, brand: 'rgb(15, 118, 110)' })).brand).toBe('rgb(15, 118, 110)')
    expect(lookOf('')).toEqual(defaultLook)
  })

  it('falls back to the default for a value that it does not know or a color that is not one', () => {
    expect(lookOf('?estilo=nada&cor=zzz&cantos=redondo&fonte=comic&densidade=larga&exemplo=tabela')).toEqual(defaultLook)
  })
})

describe('Theme builder page', () => {
  it('shows the controls, the preview, the contrast and the code of the look', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Monte o tema do seu app')
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Ajustes', 'Prévia', 'Contraste', 'Código'])
    expect(code()).toHaveTextContent('style: shadcn')
    expect(screen.getByRole('tablist', { name: 'Exemplos de componentes' })).toBeInTheDocument()
  })

  it('never skips a heading level and has no axe violations', async () => {
    const { container } = renderPage(custom)

    headingLevels().forEach((level, index, levels) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1))
    expect(await axe(container)).toHaveNoViolations()
  })

  it('asks for each choice and keeps the rest of the look', async () => {
    const user = userEvent.setup()
    const { onLookChange } = renderPage()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Cor da marca' })).getByRole('radio', { name: 'Verde' }))
    await user.click(within(screen.getByRole('radiogroup', { name: 'Cantos' })).getByRole('radio', { name: 'Reto' }))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Fonte' }), 'Serifada')
    await user.click(screen.getByRole('switch', { name: 'Densidade compacta' }))

    expect(onLookChange.mock.calls.map(([look]) => look)).toEqual([
      { ...defaultLook, brand: '#0F766E' },
      { ...defaultLook, shape: 'square' },
      { ...defaultLook, font: 'serif' },
      { ...defaultLook, compact: true }
    ])
  })

  it('takes a color typed by hand only when it is one, and says what is wrong when it is not', async () => {
    const user = userEvent.setup()
    const { onLookChange } = renderPage()
    const field = screen.getByRole('textbox', { name: 'Outra cor' })

    await user.type(field, '#12')

    expect(onLookChange).not.toHaveBeenCalled()
    expect(field).toBeInvalid()
    expect(screen.getByText(/Use um hex, como #0F766E/)).toBeInTheDocument()

    await user.type(field, '3')

    expect(onLookChange).toHaveBeenLastCalledWith({ ...defaultLook, brand: '#123' })
  })

  it('takes the color of the picker of the browser', () => {
    const { onLookChange } = renderPage()

    fireEvent.change(screen.getByLabelText('Seletor de cores'), { target: { value: '#7c3aed' } })

    expect(onLookChange).toHaveBeenCalledWith({ ...defaultLook, brand: '#7c3aed' })
  })

  it('says the accent that the theme ends up with in each mode, which is not always the color asked for', () => {
    renderPage({ ...defaultLook, brand: '#ffff00' })

    const note = screen.getByText(/a biblioteca ajusta a cor pedida/).closest('p') as HTMLElement

    expect(screen.getByRole('textbox', { name: 'Outra cor' })).toHaveValue('#ffff00')
    expect(note).toHaveTextContent('O destaque fica #676700 no modo claro e #CCCE80 no escuro')
  })

  it('goes back to the default look, and has nothing to go back to when it is already there', async () => {
    const user = userEvent.setup()
    const first = renderPage()

    expect(screen.getByRole('button', { name: 'Voltar ao padrão' })).toBeDisabled()

    first.unmount()

    const { onLookChange } = renderPage(custom)

    await user.click(screen.getByRole('button', { name: 'Voltar ao padrão' }))

    expect(onLookChange).toHaveBeenCalledWith(defaultLook)
  })

  it('checks the contrast of the theme in both modes and lists the main pairs', () => {
    renderPage(custom)

    const table = screen.getByRole('table', { name: 'Principais pares de cores' })

    expect(screen.getByText('Tema validado')).toBeInTheDocument()
    expect(screen.getByText(/Os 152 pares de cores que a biblioteca confere passam do mínimo/)).toBeInTheDocument()
    expect(within(table).getAllByRole('rowheader').map((header) => header.textContent)).toContain('Texto sobre o botão primário')
    expect(within(table).getAllByText('Aprovado')).toHaveLength(7)
    expect(within(table).queryByText('Reprovado')).not.toBeInTheDocument()
  })

  it('writes the code of the look, with the font and the density', () => {
    renderPage(custom)

    expect(code()).toHaveTextContent("import { workbench } from 'enchase/styles/workbench'")
    expect(code()).toHaveTextContent("brand: '#BE123C'")
    expect(code()).toHaveTextContent("shape: 'pill'")
    expect(code()).toHaveTextContent('fonts: { primary: "Georgia, \'Times New Roman\', serif" }')
    expect(code()).toHaveTextContent('<html data-density="compact">')
    expect(snippetOf(defaultLook)).not.toContain('fonts')
    expect(themeOf(custom).fonts).toEqual({ primary: "Georgia, 'Times New Roman', serif" })
  })

  it('copies the link of the theme and the css of the theme', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn(() => Promise.resolve())

    renderPage(custom)
    vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(writeText)

    expect(screen.getByRole('textbox', { name: 'Endereço' })).toHaveValue(`${window.location.origin}${customAddress}`)

    await user.click(screen.getByRole('button', { name: 'Copiar o link' }))

    expect(writeText).toHaveBeenLastCalledWith(`${window.location.origin}${customAddress}`)
    expect(await screen.findByText('Link copiado')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copiar o CSS' }))

    expect(String(writeText.mock.lastCall)).toContain("--enchase-font-primary: Georgia, 'Times New Roman', serif")
  })

  it('hands the css of the theme as a file', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi.fn((blob: Blob) => `blob:${blob.type}:${blob.size}`)
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('enchase-theme.css')
    })

    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }))
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Baixar enchase-theme.css' }))

    expect(click).toHaveBeenCalledTimes(1)
    expect(createObjectURL.mock.results[0]?.value).toMatch(/^blob:text\/css:\d{5}$/)
  })
})

describe('Theme builder in the site', () => {
  it('opens on the look that the address holds, and paints the page with it', async () => {
    visit(customAddress)
    await renderApp()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Monte o tema do seu app')
    expect(code()).toHaveTextContent('style: workbench')
    expect(screen.getByRole('textbox', { name: 'Outra cor' })).toHaveValue('#BE123C')
    expect(document.documentElement.dataset.density).toBe('compact')
  })

  it('keeps the address in step with the choices, without a new entry in the history', async () => {
    const user = userEvent.setup()
    const entries = window.history.length

    visit('/tema')
    await renderApp()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Cantos' })).getByRole('radio', { name: 'Pílula' }))

    expect(window.location.search).toBe('?cantos=pill')

    await user.click(screen.getByRole('button', { name: 'Voltar ao padrão' }))

    expect(window.location.search).toBe('')
    expect(window.history.length).toBe(entries)
  })

  it('is one click away from the playground of the landing page, and keeps the look on the way', async () => {
    const user = userEvent.setup()

    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    visit('/')
    await renderApp()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Cantos' })).getByRole('radio', { name: 'Reto' }))
    await user.click(screen.getByRole('link', { name: 'Abrir o construtor de tema' }))

    expect(window.location.pathname).toBe('/tema')
    expect(window.location.search).toBe('?cantos=square')
    expect(code()).toHaveTextContent("shape: 'square'")
  })
})
