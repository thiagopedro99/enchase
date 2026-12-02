import { afterEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { en as enLocale } from '@locales/en.ts'
import { ptBR as ptBRLocale } from '@locales/ptBR.ts'
import { renderApp, renderSite } from './renderSite.tsx'

import { defaultLook } from '@demo/pages/landing/defaultData.ts'
import { examples } from '@demo/pages/exemplos/defaultData.ts'
import ptBR from '@demo/pages/exemplos/texts/pt-BR.tsx'
import en from '@demo/pages/exemplos/texts/en.tsx'
import Exemplos from '@demo/pages/exemplos/index.tsx'
import { paths } from '@demo/language.ts'

import type { ExemplosTexts } from '@demo/pages/exemplos/texts/pt-BR.tsx'
import type { Language } from '@demo/language.ts'

const visit = (address: string) => window.history.replaceState(null, '', address)

const renderPage = (onLookChange = vi.fn()) => ({ ...renderSite(<Exemplos look={defaultLook} onLookChange={onLookChange} />, { page: 'examples', texts: ptBR, route: '/exemplos', toasts: true }), onLookChange })

const screenOf = (title: string) => screen.getByRole('group', { name: `Tela de exemplo: ${title}` })

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

afterEach(() => visit('/'))

describe('Examples page', () => {
  it('opens on the login screen, with one tab for each example', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Telas prontas para copiar')
    expect(within(screen.getByRole('tablist', { name: 'Telas de exemplo' })).getAllByRole('tab').map((tab) => tab.textContent)).toEqual(examples.map(({ id }) => ptBR.examples[id].label))
    expect(screen.getByRole('tab', { name: 'Login' })).toHaveAttribute('aria-selected', 'true')
    expect(within(screenOf('Login')).getByRole('heading', { name: 'Entrar na sua conta' })).toBeVisible()
  })

  it('opens the example that the address names, and falls back to the first one for an unknown name', () => {
    visit('/exemplos?exemplo=tabela')

    const { unmount } = renderPage()

    expect(screen.getByRole('tab', { name: 'Tabela com filtros' })).toHaveAttribute('aria-selected', 'true')

    unmount()
    visit('/exemplos?exemplo=nada')
    renderPage()

    expect(screen.getByRole('tab', { name: 'Login' })).toHaveAttribute('aria-selected', 'true')
  })

  it('writes the chosen example in the address', async () => {
    const user = userEvent.setup()

    visit('/exemplos')
    renderPage()

    await user.click(screen.getByRole('tab', { name: 'Painel' }))

    expect(window.location.search).toBe('?exemplo=painel')
    expect(screen.getByRole('tab', { name: 'Painel' })).toHaveAttribute('aria-selected', 'true')
  })

  it('asks for the style that the visitor picks and keeps the rest of the look', async () => {
    const user = userEvent.setup()
    const { onLookChange } = renderPage()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Estilo das telas' })).getByRole('radio', { name: 'Workbench' }))

    expect(onLookChange).toHaveBeenCalledWith({ ...defaultLook, style: 'workbench' })
  })

  it.each(examples.map(({ id }) => id))('never skips a heading level and has no axe violations in the %s example', async (id) => {
    visit(`/exemplos?exemplo=${id}`)

    const { container } = renderPage()

    headingLevels().forEach((level, index, levels) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1))
    expect(await axe(container)).toHaveNoViolations()
  })
})

const textOf = (code: unknown) => (typeof code === 'string' ? code : '')

describe('Source of an example', () => {
  it('shows the file that is running and switches between the files of the example', async () => {
    const user = userEvent.setup()

    visit('/exemplos?exemplo=painel')
    renderPage()

    const panel = screen.getByRole('tabpanel', { name: 'Painel' })
    const files = within(panel).getByRole('radiogroup', { name: 'Arquivos de Painel' })

    expect(within(files).getAllByRole('radio').map((file) => file.textContent)).toEqual(['index.tsx', 'defaultData.ts', 'styles.module.css'])
    expect(within(panel).getByLabelText('index.tsx')).toHaveTextContent("from 'enchase'")

    await user.click(within(files).getByRole('radio', { name: 'defaultData.ts' }))

    expect(within(panel).getByLabelText('defaultData.ts')).toHaveTextContent('export const periods')
  })

  it('gives every example files that only import the library, React and their own folder, so that they can be copied as they are', () => {
    examples.forEach(({ id, files }) => {
      const sources = files.flatMap(({ code }) => [...textOf(code).matchAll(/from '([^']+)'/g)].map((match) => match[1] ?? ''))

      expect(
        sources.filter((source) => !['enchase', 'enchase/icons', 'enchase/experimental/empty-state', 'enchase/experimental/date-range-picker', 'enchase/experimental/file-upload', 'enchase/experimental/stepper', 'enchase/experimental/timeline', 'enchase/experimental/tree', 'enchase/experimental/table-column-resize', 'enchase/experimental/table-virtual-rows', 'react'].includes(source) && !source.startsWith('./')),
        id
      ).toEqual([])
      expect(textOf(files.find(({ name }) => name === 'index.tsx')?.code)).toContain("from 'enchase'")
    })
  })

  it('writes no comment in the code that it shows', () => {
    examples.forEach(({ id, files }) => files.forEach(({ name, code }) => expect(/(^|\s)\/\/|\/\*/.test(textOf(code)), `${id}/${name}`).toBe(false)))
  })
})

describe('Login example', () => {
  it('says what is wrong with each field when the form is sent empty, and sends nothing', async () => {
    const user = userEvent.setup()

    renderPage()

    const login = screenOf('Login')

    await user.click(within(login).getByRole('button', { name: 'Entrar' }))

    expect(within(login).getByRole('textbox', { name: /E-mail/ })).toHaveAccessibleDescription(/Informe um e-mail válido/)
    expect(within(login).getByLabelText(/^Senha/)).toHaveAccessibleDescription(/pelo menos 8 caracteres/)
    expect(within(login).queryByRole('button', { name: 'Entrando…' })).not.toBeInTheDocument()
  })

  it('shows the button as busy while it waits and tells the result in a toast', async () => {
    const user = userEvent.setup()

    renderPage()

    const login = screenOf('Login')

    await user.type(within(login).getByRole('textbox', { name: /E-mail/ }), 'marina@atlas.app')
    await user.type(within(login).getByLabelText(/^Senha/), 'uma-senha-longa')
    await user.click(within(login).getByRole('button', { name: 'Entrar' }))

    expect(within(login).getByRole('button', { name: 'Entrando…' })).toHaveAttribute('aria-busy', 'true')
    expect(await screen.findByText('Tudo certo. Este exemplo não envia nada.', undefined, { timeout: 3000 })).toBeInTheDocument()
    expect(within(login).getByRole('button', { name: 'Entrar' })).not.toHaveAttribute('aria-busy')
  })
})

describe('Dashboard example', () => {
  it('changes the numbers with the period', async () => {
    const user = userEvent.setup()

    visit('/exemplos?exemplo=painel')
    renderPage()

    const dashboard = screenOf('Painel')

    expect(within(dashboard).getByText('R$ 76.930')).toBeInTheDocument()

    await user.click(within(dashboard).getByRole('radio', { name: '7 dias' }))

    expect(within(dashboard).getByText('R$ 18.420')).toBeInTheDocument()
    expect(within(dashboard).getByRole('progressbar', { name: 'Receita do trimestre' })).toHaveAttribute('aria-valuenow', '62')
  })
})

describe('Orders example', () => {
  const open = () => {
    visit('/exemplos?exemplo=tabela')
    renderPage()

    return screenOf('Tabela com filtros')
  }

  const summary = (orders: HTMLElement) =>
    within(orders)
      .getAllByRole('status')
      .find((region) => /pedido/.test(region.textContent ?? '')) as HTMLElement

  const firstOrder = (orders: HTMLElement) => within(within(orders).getAllByRole('row')[1] as HTMLElement).getByRole('rowheader').textContent

  it('lists the newest orders first, six to a page', () => {
    const orders = open()

    expect(within(orders).getAllByRole('row')).toHaveLength(7)
    expect(firstOrder(orders)).toBe('#4821')
    expect(summary(orders)).toHaveTextContent('14 pedidos')
  })

  it('opens a row on the history of its order, named after the order, and closes it again', async () => {
    const user = userEvent.setup()
    const orders = open()

    await user.click(within(orders).getByRole('button', { name: 'Mostrar detalhes #4817' }))

    const history = within(orders).getByRole('list', { name: 'Histórico do pedido #4817' })

    expect(within(history).getAllByRole('listitem').map((item) => item.querySelector('[data-slot="timeline-title"]')?.textContent)).toEqual(['Pedido criado', 'Pagamento recusado'])
    expect(within(orders).getAllByRole('row')).toHaveLength(8)

    await user.click(within(orders).getByRole('button', { name: 'Ocultar detalhes #4817' }))

    expect(within(orders).queryByRole('list', { name: 'Histórico do pedido #4817' })).not.toBeInTheDocument()
  })

  it('puts a handle to resize in every column but the one of the actions, named after its column', async () => {
    const orders = open()

    await waitFor(() => expect(within(orders).getAllByRole('separator').map((handle) => handle.getAttribute('aria-labelledby')?.split(' ').map((id) => document.getElementById(id)?.textContent).join(' '))).toEqual(['Redimensionar coluna Pedido', 'Redimensionar coluna Cliente', 'Redimensionar coluna Situação', 'Redimensionar coluna Data', 'Redimensionar coluna Total']))
    expect(within(orders).getAllByRole('columnheader').map((header) => header.textContent)).toContain('Ações')
  })

  it('filters by the search and by the status, and goes back to the first page', async () => {
    const user = userEvent.setup()
    const orders = open()

    await user.click(within(within(orders).getByRole('navigation', { name: 'Páginas de pedidos' })).getByRole('button', { name: /2/ }))
    await user.type(within(orders).getByRole('searchbox', { name: 'Buscar' }), 'aurora')

    expect(summary(orders)).toHaveTextContent('1 pedido')
    expect(firstOrder(orders)).toBe('#4816')

    await user.selectOptions(within(orders).getByRole('combobox', { name: 'Situação' }), 'Recusado')

    expect(within(orders).getByText('Nenhum pedido com esses filtros')).toBeInTheDocument()
    expect(summary(orders)).toHaveTextContent('0 pedidos')
  })

  it('filters by the period typed in the date fields', async () => {
    const user = userEvent.setup()
    const orders = open()

    await user.type(within(orders).getByRole('textbox', { name: 'Data inicial' }), '25/11/2026')
    await user.tab()

    expect(summary(orders)).toHaveTextContent('6 pedidos')

    await user.type(within(orders).getByRole('textbox', { name: 'Data final' }), '26/11/2026')
    await user.tab()

    expect(summary(orders)).toHaveTextContent('4 pedidos')
    expect(within(orders).getByRole('button', { name: 'Limpar filtros' })).toBeInTheDocument()
  })

  it('clears the filters from the empty table', async () => {
    const user = userEvent.setup()
    const orders = open()

    await user.type(within(orders).getByRole('searchbox', { name: 'Buscar' }), 'zzz')
    await user.click(within(within(orders).getByRole('table')).getByRole('button', { name: 'Limpar filtros' }))

    expect(within(orders).getByRole('searchbox', { name: 'Buscar' })).toHaveValue('')
    expect(summary(orders)).toHaveTextContent('14 pedidos')
  })

  it('sorts by the total when its header is pressed', async () => {
    const user = userEvent.setup()
    const orders = open()

    await user.click(within(orders).getByRole('button', { name: /Total/ }))

    expect(within(orders).getByRole('columnheader', { name: /Total/ })).toHaveAttribute('aria-sort', 'ascending')
    expect(within(within(orders).getAllByRole('row')[1] as HTMLElement).getByText(/R\$\s390,00/)).toBeInTheDocument()
  })

  it('tells the place of each row in the whole list, on every page', async () => {
    const user = userEvent.setup()
    const orders = open()
    const indexes = () =>
      within(orders)
        .getAllByRole('row')
        .map((row) => row.getAttribute('aria-rowindex'))

    expect(within(orders).getByRole('table')).toHaveAttribute('aria-rowcount', '15')
    expect(indexes()).toEqual(['1', '2', '3', '4', '5', '6', '7'])

    await user.click(within(within(orders).getByRole('navigation', { name: 'Páginas de pedidos' })).getByRole('button', { name: /3/ }))

    expect(indexes()).toEqual(['1', '14', '15'])
  })

  it('selects the orders of every page with the box of the header', async () => {
    const user = userEvent.setup()
    const orders = open()

    await user.click(within(orders).getByRole('checkbox', { name: 'Selecionar todas as linhas' }))

    expect(summary(orders)).toHaveTextContent('14 pedidos selecionados')

    await user.click(within(orders).getAllByRole('checkbox')[1] as HTMLElement)

    expect(summary(orders)).toHaveTextContent('13 pedidos selecionados')
    expect(within(orders).getByRole('checkbox', { name: 'Selecionar todas as linhas' })).toBePartiallyChecked()
  })

  it('counts the selected rows and offers the action for them', async () => {
    const user = userEvent.setup()
    const orders = open()
    const boxes = within(orders).getAllByRole('checkbox')

    await user.click(boxes[1] as HTMLElement)
    await user.click(boxes[2] as HTMLElement)

    expect(summary(orders)).toHaveTextContent('2 pedidos selecionados')
    expect(within(orders).getByRole('button', { name: 'Exportar seleção' })).toBeInTheDocument()
  })
})

describe('Activity example', () => {
  const open = () => {
    visit('/exemplos?exemplo=registro')
    renderPage()

    return screenOf('Lista longa')
  }

  const firstRow = (activity: HTMLElement) => within(activity).getAllByRole('row')[1] as HTMLElement

  it('draws a window of the ten thousand rows and says the size of the whole list', () => {
    const activity = open()

    expect(within(activity).getByRole('status')).toHaveTextContent('10.000 registros')
    expect(within(activity).getByRole('table')).toHaveAttribute('aria-rowcount', '10001')
    expect(within(activity).getAllByRole('row')).toHaveLength(25)
    expect(firstRow(activity)).toHaveAttribute('aria-rowindex', '2')
    expect(within(activity).getByText(/desenha só as linhas que estão à vista: 24 de 10\.000 agora/)).toBeInTheDocument()
  })

  it('filters by the search and by the area, and offers to clear from the empty table', async () => {
    const user = userEvent.setup()
    const activity = open()

    await user.type(within(activity).getByRole('searchbox', { name: 'Buscar' }), 'reembolsou')

    expect(within(firstRow(activity)).getByText('Reembolsou um pedido')).toBeInTheDocument()
    expect(within(activity).getByRole('status')).not.toHaveTextContent('10.000 registros')

    await user.selectOptions(within(activity).getByRole('combobox', { name: 'Área' }), 'Equipe')

    expect(within(activity).getByRole('status')).toHaveTextContent('0 registros')

    await user.click(within(within(activity).getByRole('table')).getByRole('button', { name: 'Limpar filtros' }))

    expect(within(activity).getByRole('status')).toHaveTextContent('10.000 registros')
  })

  it('opens a row on where the action came from', async () => {
    const user = userEvent.setup()
    const activity = open()

    await user.click(within(firstRow(activity)).getByRole('button', { name: /Mostrar detalhes/ }))

    expect(within(activity).getByText('Entrada com senha e código do aplicativo autenticador.')).toBeInTheDocument()
    expect(within(activity).getAllByRole('row')).toHaveLength(26)
  })
})

describe('Settings example', () => {
  const open = () => {
    visit('/exemplos?exemplo=configuracoes')
    renderPage()

    return screenOf('Configurações')
  }

  it('asks for the name before saving the profile', async () => {
    const user = userEvent.setup()
    const settings = open()

    await user.clear(within(settings).getByRole('textbox', { name: /Nome/ }))
    await user.click(within(settings).getByRole('button', { name: 'Salvar perfil' }))

    expect(within(settings).getByRole('textbox', { name: /Nome/ })).toHaveAccessibleDescription(/Informe como o time deve chamar você/)
  })

  it('confirms before the action that cannot be undone, and keeps the account when the visitor gives up', async () => {
    const user = userEvent.setup()
    const settings = open()

    await user.click(within(settings).getByRole('tab', { name: 'Segurança' }))
    await user.click(within(settings).getByRole('button', { name: 'Excluir conta' }))

    const dialog = await screen.findByRole('alertdialog', { name: 'Excluir a conta?' })

    await user.click(within(dialog).getByRole('button', { name: 'Manter conta' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(screen.queryByText('Conta de demonstração: nada foi excluído.')).not.toBeInTheDocument()
  })

  it('grants a whole group of permissions at once, and leaves alone the branch that only the owner changes', async () => {
    const user = userEvent.setup()
    const settings = open()

    await user.click(within(settings).getByRole('tab', { name: 'Permissões' }))

    const tree = within(settings).getByRole('tree', { name: 'Permissões do perfil Atendimento' })
    const item = (name: string) => within(tree).getByRole('treeitem', { name })

    expect(within(settings).getByText('3 permissões concedidas')).toBeInTheDocument()
    expect(item('Pedidos')).toHaveAttribute('aria-checked', 'mixed')

    await user.click(item('Clientes').querySelector('[data-slot="tree-row"]') as HTMLElement)

    expect(item('Clientes')).toHaveAttribute('aria-checked', 'true')
    expect(item('Exportar a lista')).toHaveAttribute('aria-checked', 'true')
    expect(within(settings).getByText('5 permissões concedidas')).toBeInTheDocument()

    await user.click(item('Financeiro (só o dono da conta)').querySelector('[data-slot="tree-row"]') as HTMLElement)

    expect(item('Financeiro (só o dono da conta)')).toHaveAttribute('aria-disabled', 'true')
    expect(item('Financeiro (só o dono da conta)')).toHaveAttribute('aria-checked', 'false')
    expect(within(settings).getByText('5 permissões concedidas')).toBeInTheDocument()
  })
})

describe('Signup example', () => {
  const open = () => {
    visit('/exemplos?exemplo=cadastro')
    renderPage()

    return screenOf('Cadastro em etapas')
  }

  const current = (signup: HTMLElement) => within(signup).getByRole('navigation', { name: 'Etapas do cadastro' }).querySelector('[aria-current="step"]')

  it('checks each step before the next one, and takes the documents', async () => {
    const user = userEvent.setup()
    const signup = open()

    await user.click(within(signup).getByRole('button', { name: 'Continuar' }))

    expect(within(signup).getByRole('textbox', { name: /Nome da empresa/ })).toHaveAccessibleDescription(/Informe o nome da empresa/)
    expect(current(signup)).toHaveTextContent('Empresa')

    await user.type(within(signup).getByRole('textbox', { name: /Nome da empresa/ }), 'Orla Café')
    await user.type(within(signup).getByRole('textbox', { name: /E-mail de contato/ }), 'financeiro@orlacafe.com')
    await user.click(within(signup).getByRole('button', { name: 'Continuar' }))

    expect(current(signup)).toHaveTextContent('Documentos')

    await user.click(within(signup).getByRole('button', { name: 'Continuar' }))

    expect(within(signup).getByText('Envie pelo menos um documento.')).toBeInTheDocument()

    await user.upload(within(signup).getByLabelText(/Documentos da empresa/), new File(['contrato'], 'contrato.pdf', { type: 'application/pdf' }))
    await user.click(within(signup).getByRole('button', { name: 'Continuar' }))

    expect(current(signup)).toHaveTextContent('Revisão')
    expect(within(signup).getByText('contrato.pdf')).toBeInTheDocument()
    expect(within(signup).getByRole('button', { name: 'Concluir cadastro' })).toBeInTheDocument()
  })

  it('goes back to a finished step from the indicator and keeps what was typed', async () => {
    const user = userEvent.setup()
    const signup = open()

    await user.type(within(signup).getByRole('textbox', { name: /Nome da empresa/ }), 'Orla Café')
    await user.type(within(signup).getByRole('textbox', { name: /E-mail de contato/ }), 'financeiro@orlacafe.com')
    await user.click(within(signup).getByRole('button', { name: 'Continuar' }))
    await user.click(within(signup).getByRole('button', { name: /Empresa/ }))

    expect(current(signup)).toHaveTextContent('Empresa')
    expect(within(signup).getByRole('textbox', { name: /Nome da empresa/ })).toHaveValue('Orla Café')
  })
})


const renderEnglish = (onLookChange = vi.fn()) => ({ ...renderSite(<Exemplos look={defaultLook} onLookChange={onLookChange} />, { language: 'en', page: 'examples', texts: en, locale: enLocale, route: paths.en.examples, toasts: true }), onLookChange })

const englishScreenOf = (title: string) => screen.getByRole('group', { name: `Example screen: ${title}` })

describe('Examples page in English', () => {
  it('opens on the sign-in screen, with one tab for each example, and says that the screens are in Portuguese', () => {
    renderEnglish()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ready-made screens to copy')
    expect(within(screen.getByRole('tablist', { name: 'Example screens' })).getAllByRole('tab').map((tab) => tab.textContent)).toEqual(examples.map(({ id }) => en.examples[id].label))
    expect(screen.getByRole('tab', { name: 'Sign in' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('The sample screens are written in Portuguese. The code works the same in any language.')).toBeInTheDocument()
    expect(within(englishScreenOf('Sign in')).getByRole('heading', { name: 'Entrar na sua conta' })).toBeVisible()
    expect(document.title).toBe('Examples · Enchase')
  })

  it('says nothing about the language of the screens in Portuguese', () => {
    renderPage()

    expect(screen.queryByText(/portugu/i)).not.toBeInTheDocument()
  })

  it('opens the example that the same address names in Portuguese, and writes the chosen id in the address', async () => {
    const user = userEvent.setup()

    visit('/en/examples?exemplo=tabela')

    const { unmount } = renderEnglish()

    expect(screen.getByRole('tab', { name: 'Table with filters' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('atlas.app/orders')).toBeInTheDocument()

    unmount()
    visit('/en/examples')
    renderEnglish()

    await user.click(screen.getByRole('tab', { name: 'Dashboard' }))

    expect(window.location.search).toBe('?exemplo=painel')
    expect(screen.getByRole('tab', { name: 'Dashboard' })).toHaveAttribute('aria-selected', 'true')
  })

  it('asks for the style that the visitor picks by its English name', async () => {
    const user = userEvent.setup()
    const { onLookChange } = renderEnglish()

    await user.click(within(screen.getByRole('radiogroup', { name: 'Style of the screens' })).getByRole('radio', { name: 'Workbench' }))

    expect(onLookChange).toHaveBeenCalledWith({ ...defaultLook, style: 'workbench' })
  })

  it('names the files of the example and says how many to copy, and switches between them', async () => {
    const user = userEvent.setup()

    visit('/en/examples?exemplo=painel')
    renderEnglish()

    const panel = screen.getByRole('tabpanel', { name: 'Dashboard' })
    const files = within(panel).getByRole('radiogroup', { name: 'Files for Dashboard' })

    expect(within(panel).getByRole('heading', { level: 3, name: 'The code of this screen' })).toBeInTheDocument()
    expect(within(panel).getByText('It is the same file that is running above. Copy the 3 files into a folder and import the component.')).toBeInTheDocument()
    expect(within(panel).getByRole('list', { name: 'Components used in this screen' })).toBeInTheDocument()

    await user.click(within(files).getByRole('radio', { name: 'defaultData.ts' }))

    expect(within(panel).getByLabelText('defaultData.ts')).toHaveTextContent('export const periods')
    expect(within(panel).getByRole('button', { name: 'Copy: defaultData.ts' })).toBeInTheDocument()
  })

  it('opens from the English address, with no notice that the page is untranslated', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    visit(paths.en.examples)
    await renderApp()

    expect(screen.getByRole('heading', { level: 1, name: 'Ready-made screens to copy' })).toBeInTheDocument()
    expect(screen.queryByText('This page has not been translated yet')).not.toBeInTheDocument()
  })

  it.each(examples.map(({ id }) => id))('never skips a heading level and has no axe violations in the %s example', async (id) => {
    visit(`/en/examples?exemplo=${id}`)

    const { container } = renderEnglish()

    headingLevels().forEach((level, index, levels) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1))
    expect(await axe(container)).toHaveNoViolations()
  })
})

const attributes = ['aria-label', 'title', 'placeholder', 'alt']

const screenSelector = '[role="group"][aria-label^="Tela de exemplo: "], [role="group"][aria-label^="Example screen: "]'

const insideScreen = (node: Node) => Boolean(node.parentElement?.closest(screenSelector))

const textsOf = (language: Language, texts: ExemplosTexts, id: string) => {
  visit(`${paths[language].examples}?exemplo=${id}`)

  const { container, unmount } = renderSite(<Exemplos look={defaultLook} onLookChange={vi.fn()} />, { language, page: 'examples', texts, locale: language === 'en' ? enLocale : ptBRLocale, route: paths[language].examples, toasts: true })
  const found = new Set<string>([document.title])
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!insideScreen(node) && !node.parentElement?.closest('code, pre, style, script')) found.add((node.textContent ?? '').replace(/\s+/g, ' ').trim())
  }

  container.querySelectorAll('[aria-label], [title], [placeholder], [alt]').forEach((element) => {
    if (!insideScreen(element)) attributes.forEach((attribute) => found.add(element.getAttribute(attribute) ?? ''))
  })

  unmount()

  return [...found].filter((text) => /\p{L}/u.test(text))
}

describe('Nothing left in Portuguese on the examples page', () => {
  const sameInBoth = ['Enchase', 'Material 2', 'Material 3', 'shadcn', 'Workbench', 'GitHub', 'npm', 'index.tsx', 'defaultData.ts', 'styles.module.css', 'tsx', 'css']

  it('has no text of the Portuguese page in the English one, around the sample screen and its code panel, in any of the six examples, except proper nouns, file names and component names', () => {
    const componentNames = new Set(examples.flatMap(({ components }) => components))

    examples.forEach(({ id }) => {
      const portuguese = new Set(textsOf('pt-BR', ptBR, id))
      const english = textsOf('en', en, id)

      expect(
        english.filter((text) => portuguese.has(text) && !sameInBoth.includes(text) && !componentNames.has(text)),
        id
      ).toEqual([])
      expect(english.length, id).toBeGreaterThan(20)
    })
  })
})
