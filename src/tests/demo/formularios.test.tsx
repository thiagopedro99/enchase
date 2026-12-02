import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'

import { anatomyFiles, lessonFiles } from '@demo/pages/formularios/defaultData.ts'
import Formularios from '@demo/pages/formularios/index.tsx'
import App from '@demo/App.tsx'

const visit = (address: string) => window.history.replaceState(null, '', address)

const renderPage = () => renderWithProviders(<Formularios />, { route: '/formularios', toasts: true })

const formOf = (name: string) => screen.getByRole('group', { name })

const messages = (form: HTMLElement) =>
  within(form)
    .queryAllByRole('alert')
    .map((message) => message.textContent)

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

const allowed = ['enchase', 'react', 'react-hook-form', '@hookform/resolvers/zod', 'zod']

afterEach(() => visit('/'))

describe('Forms guide page', () => {
  it('teaches the field first and then the three ways to validate', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Formulários com validação')
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['O que cada campo já faz', 'Validar ao enviar, sem biblioteca', 'O erro que vem do servidor', 'Com react-hook-form e Zod'])
  })

  it('never skips a heading level and has no axe violations', async () => {
    const { container } = renderPage()

    headingLevels().forEach((level, index, levels) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1))
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the file that runs in each form, which only imports what an app can install, and has no comment', () => {
    renderPage()

    expect(screen.getByLabelText('PlainForm.tsx', { selector: 'pre' })).toHaveTextContent('const PlainForm = () =>')
    expect(screen.getByLabelText('ServerForm.tsx', { selector: 'pre' })).toHaveTextContent('const ServerForm = () =>')
    expect(screen.getByLabelText('HookForm.tsx', { selector: 'pre' })).toHaveTextContent('zodResolver(schema)')
    expect(screen.getByLabelText('Instalação', { selector: 'pre' })).toHaveTextContent('npm install react-hook-form @hookform/resolvers zod')

    for (const { name, language, code } of [...anatomyFiles, ...lessonFiles.flat()]) {
      if (language !== 'tsx') continue

      const sources = [...code.matchAll(/from '([^']+)'/g)].map((match) => match[1] ?? '')

      expect(
        sources.filter((source) => !allowed.includes(source)),
        name
      ).toEqual([])
      expect(/(^|\s)\/\/|\/\*/.test(code), name).toBe(false)
    }
  })

  it('opens from the menu of the site', async () => {
    const user = userEvent.setup()

    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    visit('/')
    render(<App />)

    await user.click(within(screen.getByRole('navigation', { name: 'Navegação principal' })).getByRole('link', { name: 'Formulários' }))

    expect(window.location.pathname).toBe('/formularios')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Formulários com validação')
  })
})

describe('Anatomy of a field', () => {
  it('swaps the helper text for the message and marks the field while there is an error', async () => {
    const user = userEvent.setup()

    renderPage()

    const anatomy = formOf('Um campo com ajuda e com erro')
    const field = within(anatomy).getByRole('textbox', { name: /E-mail/ })

    expect(field).not.toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Só para avisos da conta.')

    await user.click(within(anatomy).getByRole('switch', { name: 'Mostrar uma mensagem de erro' }))

    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(messages(anatomy)).toEqual(['Informe um e-mail válido, como voce@empresa.com.'])
    expect(within(anatomy).queryByText('Só para avisos da conta.')).not.toBeInTheDocument()
  })
})

describe('Form validated on submit', () => {
  const open = () => {
    renderPage()

    return formOf('Formulário validado ao enviar')
  }

  it('says nothing while the form was never sent', async () => {
    const user = userEvent.setup()
    const form = open()

    await user.type(within(form).getByRole('textbox', { name: /E-mail/ }), 'ana')
    await user.tab()

    expect(messages(form)).toEqual([])
  })

  it('gives every field its message when it is sent empty, and takes the focus to the first one', async () => {
    const user = userEvent.setup()
    const form = open()

    await user.click(within(form).getByRole('button', { name: 'Criar conta' }))

    expect(messages(form)).toEqual(['Informe o seu nome.', 'Informe um e-mail válido, como voce@empresa.com.', 'Escolha um plano.', 'Aceite os termos para continuar.'])
    expect(within(form).getByRole('textbox', { name: /Nome/ })).toHaveFocus()
  })

  it('takes the focus to the first field that is wrong, not to the first field', async () => {
    const user = userEvent.setup()
    const form = open()

    await user.type(within(form).getByRole('textbox', { name: /Nome/ }), 'Ana')
    await user.click(within(form).getByRole('button', { name: 'Criar conta' }))

    expect(within(form).getByRole('textbox', { name: /E-mail/ })).toHaveFocus()
  })

  it('drops each message as its field is fixed, and sends when none is left', async () => {
    const user = userEvent.setup()
    const form = open()

    await user.click(within(form).getByRole('button', { name: 'Criar conta' }))
    await user.type(within(form).getByRole('textbox', { name: /Nome/ }), 'Ana')

    expect(messages(form)).toEqual(['Informe um e-mail válido, como voce@empresa.com.', 'Escolha um plano.', 'Aceite os termos para continuar.'])

    await user.type(within(form).getByRole('textbox', { name: /E-mail/ }), 'ana@empresa.com')
    await user.selectOptions(within(form).getByRole('combobox', { name: /Plano/ }), 'Equipe')
    await user.click(within(form).getByRole('checkbox', { name: 'Li e aceito os termos de uso' }))

    expect(messages(form)).toEqual([])

    await user.click(within(form).getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByText('Conta conferida. Este exemplo não envia nada.')).toBeInTheDocument()
    expect(within(form).getByRole('textbox', { name: /Nome/ })).toHaveValue('')
  })
})

describe('Form with an answer from the server', () => {
  const open = () => {
    renderPage()

    const form = formOf('Formulário com resposta do servidor')

    return { form, field: within(form).getByRole('textbox'), send: within(form).getByRole('button', { name: 'Enviar convite' }) }
  }

  it('refuses an address that is not one without asking the server', async () => {
    const user = userEvent.setup()
    const { form, field, send } = open()

    await user.type(field, 'ana')
    await user.click(send)

    expect(messages(form)).toEqual(['Informe um e-mail válido, como voce@empresa.com.'])
    expect(field).toHaveFocus()
    expect(send).not.toHaveAttribute('aria-busy', 'true')
  })

  it('puts the message of the server in the field that it is about, takes the focus there, and drops it when the field changes', async () => {
    const user = userEvent.setup()
    const { form, field, send } = open()

    await user.type(field, 'ana@empresa.com')
    await user.click(send)

    expect(await within(form).findByText('Este e-mail já faz parte do time.', undefined, { timeout: 3000 })).toBeInTheDocument()
    expect(field).toBeInvalid()
    expect(field).toHaveFocus()

    await user.type(field, 'x')

    expect(messages(form)).toEqual([])
  })

  it('shows an error that belongs to no field above the form', async () => {
    const user = userEvent.setup()
    const { form, field, send } = open()

    await user.type(field, 'falha@empresa.com')
    await user.click(send)

    expect(await within(form).findByText('O convite não foi enviado', undefined, { timeout: 3000 })).toBeInTheDocument()
    expect(within(form).getByText('O servidor não respondeu. Tente de novo em instantes.')).toBeInTheDocument()
    expect(field).toBeValid()
  })

  it('tells the result in a toast and empties the field when the server accepts', async () => {
    const user = userEvent.setup()
    const { field, send } = open()

    await user.type(field, 'nova@empresa.com')
    await user.click(send)

    expect(await screen.findByText('Convite para nova@empresa.com conferido. Este exemplo não envia nada.', undefined, { timeout: 3000 })).toBeInTheDocument()
    expect(field).toHaveValue('')
  })
})

describe('Form with react-hook-form and Zod', () => {
  it('gives every field the message of the schema and takes the focus to the first one', async () => {
    const user = userEvent.setup()

    renderPage()

    const form = formOf('Formulário com react-hook-form e Zod')

    await user.click(within(form).getByRole('button', { name: 'Fazer inscrição' }))

    expect(await within(form).findByText('Informe um e-mail válido.')).toBeInTheDocument()
    expect(messages(form)).toEqual(['Informe um e-mail válido.', 'Escolha um ingresso.', 'Escolha um país.', 'Escolha uma data.', 'Diga como você vai participar.', 'Aceite os termos para continuar.'])
    expect(within(form).getByRole('textbox', { name: /E-mail/ })).toHaveFocus()
  })

  it('sends what the schema accepts', async () => {
    const user = userEvent.setup()

    renderPage()

    const form = formOf('Formulário com react-hook-form e Zod')

    await user.type(within(form).getByRole('textbox', { name: /E-mail/ }), 'ana@empresa.com')
    await user.selectOptions(within(form).getByRole('combobox', { name: /Ingresso/ }), 'Time')
    await user.type(within(form).getByRole('combobox', { name: /País/ }), 'Bra')
    await user.keyboard('{ArrowDown}{Enter}')
    await user.type(within(form).getByRole('textbox', { name: /Data da sessão/ }), '15/12/2026')
    await user.tab()
    await user.click(within(form).getByRole('radio', { name: 'On-line' }))
    await user.click(within(form).getByRole('checkbox', { name: 'Li e aceito os termos' }))
    await user.click(within(form).getByRole('button', { name: 'Fazer inscrição' }))

    expect(await screen.findByText('Inscrição de ana@empresa.com conferida. Este exemplo não envia nada.')).toBeInTheDocument()
    expect(messages(form)).toEqual([])
  })
})
