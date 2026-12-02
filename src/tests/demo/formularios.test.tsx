import { afterEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { en as enLocale } from '@locales/en.ts'
import { ptBR as ptBRLocale } from '@locales/ptBR.ts'
import ts from 'typescript'
import { renderApp, renderSite } from './renderSite.tsx'

import { fieldsWithError } from '@demo/pages/formularios/defaultData.ts'
import ptBR from '@demo/pages/formularios/texts/pt-BR.tsx'
import en from '@demo/pages/formularios/texts/en.tsx'
import Formularios from '@demo/pages/formularios/index.tsx'
import { paths } from '@demo/language.ts'

import type { FormulariosTexts } from '@demo/pages/formularios/texts/pt-BR.tsx'
import type { Language } from '@demo/language.ts'

const visit = (address: string) => window.history.replaceState(null, '', address)

const renderPage = () => renderSite(<Formularios />, { page: 'forms', texts: ptBR, route: '/formularios', toasts: true })

const renderEnglish = () => renderSite(<Formularios />, { language: 'en', page: 'forms', texts: en, locale: enLocale, route: paths.en.forms, toasts: true })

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

    for (const { name, language, code } of [ptBR, en].flatMap((texts) => [texts.field.files, texts.plain.files, texts.server.files, texts.library.files].flat())) {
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
    await renderApp()

    await user.click(within(screen.getByRole('navigation', { name: 'Navegação principal' })).getByRole('link', { name: 'Formulários' }))

    expect(window.location.pathname).toBe('/formularios')
    expect(await screen.findByRole('heading', { level: 1, name: 'Formulários com validação' }, { timeout: 5000 })).toBeInTheDocument()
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

describe('Forms guide page in English', () => {
  it('teaches the field first and then the three ways to validate', () => {
    renderEnglish()

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Forms with validation')
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['What each field already does', 'Validate on submit, without a library', 'The error that comes from the server', 'With react-hook-form and Zod'])
    expect(document.title).toBe('Forms · Enchase')
  })

  it('never skips a heading level and has no axe violations', async () => {
    const { container } = renderEnglish()

    headingLevels().forEach((level, index, levels) => expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1))
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows the English file that runs in each form, with the installation line, the table and the guide link', () => {
    renderEnglish()

    expect(screen.getByLabelText('PlainForm.tsx', { selector: 'pre' })).toHaveTextContent("'Enter your name.'")
    expect(screen.getByLabelText('ServerForm.tsx', { selector: 'pre' })).toHaveTextContent("'fail@company.com'")
    expect(screen.getByLabelText('HookForm.tsx', { selector: 'pre' })).toHaveTextContent('locale="en-US"')
    expect(screen.getByLabelText('Installation', { selector: 'pre' })).toHaveTextContent('npm install react-hook-form @hookform/resolvers zod')
    expect(screen.getByLabelText('The field', { selector: 'pre' })).toHaveTextContent('error={problems.email}')
    expect(screen.getByRole('link', { name: 'forms guide in the documentation' })).toHaveAttribute('href', expect.stringContaining('system-forms-guide'))
    expect(screen.getByRole('table', { name: 'How each field connects to react-hook-form' })).toBeInTheDocument()
  })

  it('opens from the English address, with no notice that the page is untranslated', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    visit(paths.en.forms)
    await renderApp()

    expect(screen.getByRole('heading', { level: 1, name: 'Forms with validation' })).toBeInTheDocument()
    expect(screen.queryByText('This page has not been translated yet')).not.toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Forms' })).toHaveAttribute('href', paths.en.forms)
  })

  it('swaps the helper text for the message in the anatomy of a field', async () => {
    const user = userEvent.setup()

    renderEnglish()

    const anatomy = formOf('A field with help and with an error')
    const field = within(anatomy).getByRole('textbox', { name: /Email/ })

    expect(field).toHaveAccessibleDescription('Only for account notices.')

    await user.click(within(anatomy).getByRole('switch', { name: 'Show an error message' }))

    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(messages(anatomy)).toEqual(['Enter a valid email, like you@company.com.'])
  })

  it('validates on submit, takes the focus to the first wrong field and sends when none is left', async () => {
    const user = userEvent.setup()

    renderEnglish()

    const form = formOf('Form validated on submit')

    await user.click(within(form).getByRole('button', { name: 'Create account' }))

    expect(messages(form)).toEqual(['Enter your name.', 'Enter a valid email, like you@company.com.', 'Choose a plan.', 'Accept the terms to continue.'])
    expect(within(form).getByRole('textbox', { name: /Name/ })).toHaveFocus()

    await user.type(within(form).getByRole('textbox', { name: /Name/ }), 'Ana')
    await user.type(within(form).getByRole('textbox', { name: /Email/ }), 'ana@company.com')
    await user.selectOptions(within(form).getByRole('combobox', { name: /Plan/ }), 'Team')
    await user.click(within(form).getByRole('checkbox', { name: 'I have read and accept the terms of use' }))
    await user.click(within(form).getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Account checked. This example does not send anything.')).toBeInTheDocument()
    expect(within(form).getByRole('textbox', { name: /Name/ })).toHaveValue('')
  })

  describe('form with an answer from the server', () => {
    const open = () => {
      renderEnglish()

      const form = formOf('Form with an answer from the server')

      return { form, field: within(form).getByRole('textbox'), send: within(form).getByRole('button', { name: 'Send invitation' }) }
    }

    it('refuses an address that is not one without asking the server', async () => {
      const user = userEvent.setup()
      const { form, field, send } = open()

      await user.type(field, 'ana')
      await user.click(send)

      expect(messages(form)).toEqual(['Enter a valid email, like you@company.com.'])
      expect(field).toHaveFocus()
    })

    it('puts the message of the server in the field that it is about', async () => {
      const user = userEvent.setup()
      const { form, field, send } = open()

      await user.type(field, 'ana@company.com')
      await user.click(send)

      expect(within(form).getByRole('button', { name: 'Sending…' })).toHaveAttribute('aria-busy', 'true')
      expect(await within(form).findByText('This email is already on the team.', undefined, { timeout: 3000 })).toBeInTheDocument()
      expect(field).toBeInvalid()
      expect(field).toHaveFocus()
    })

    it('shows an error that belongs to no field above the form', async () => {
      const user = userEvent.setup()
      const { form, field, send } = open()

      await user.type(field, 'fail@company.com')
      await user.click(send)

      expect(await within(form).findByText('The invitation was not sent', undefined, { timeout: 3000 })).toBeInTheDocument()
      expect(within(form).getByText('The server did not respond. Try again in a moment.')).toBeInTheDocument()
      expect(field).toBeValid()
    })

    it('tells the result in a toast and empties the field when the server accepts', async () => {
      const user = userEvent.setup()
      const { field, send } = open()

      await user.type(field, 'new@company.com')
      await user.click(send)

      expect(await screen.findByText('Invitation to new@company.com checked. This example does not send anything.', undefined, { timeout: 3000 })).toBeInTheDocument()
      expect(field).toHaveValue('')
    })
  })

  describe('form with react-hook-form and Zod', () => {
    it('gives every field the message of the schema and takes the focus to the first one', async () => {
      const user = userEvent.setup()

      renderEnglish()

      const form = formOf('Form with react-hook-form and Zod')

      await user.click(within(form).getByRole('button', { name: 'Register' }))

      expect(await within(form).findByText('Enter a valid email.')).toBeInTheDocument()
      expect(messages(form)).toEqual(['Enter a valid email.', 'Choose a ticket.', 'Choose a country.', 'Choose a date.', 'Say how you will attend.', 'Accept the terms to continue.'])
      expect(within(form).getByRole('textbox', { name: /Email/ })).toHaveFocus()
    })

    it('sends what the schema accepts, with the date typed in the English format', async () => {
      const user = userEvent.setup()

      renderEnglish()

      const form = formOf('Form with react-hook-form and Zod')

      await user.type(within(form).getByRole('textbox', { name: /Email/ }), 'ana@company.com')
      await user.selectOptions(within(form).getByRole('combobox', { name: /Ticket/ }), 'Team')
      await user.type(within(form).getByRole('combobox', { name: /Country/ }), 'Can')
      await user.keyboard('{ArrowDown}{Enter}')
      await user.type(within(form).getByRole('textbox', { name: /Session date/ }), '12/15/2026')
      await user.tab()
      await user.click(within(form).getByRole('radio', { name: 'Online' }))
      await user.click(within(form).getByRole('checkbox', { name: 'I have read and accept the terms' }))
      await user.click(within(form).getByRole('button', { name: 'Register' }))

      expect(await screen.findByText('Registration for ana@company.com checked. This example does not send anything.')).toBeInTheDocument()
      expect(messages(form)).toEqual([])
    })
  })
})

const tokens = (code: string) => {
  const file = ts.createSourceFile('twin.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: string[] = []

  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) found.push('"text"')
    else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) found.push('`text`')
    else if (ts.isJsxText(node)) {
      if (!node.containsOnlyTriviaWhiteSpaces) found.push('<text>')
    } else if (node.getChildCount(file) === 0) {
      if (node.getText(file)) found.push(node.getText(file))
    } else node.getChildren(file).forEach(visit)
  }

  visit(file)

  return found.join(' ')
}

describe('Twin files of the forms', () => {
  it('tells apart a text that changed from a line of logic that changed', () => {
    expect(tokens("const hello = (name: string) => `Hi ${name}` + 'x'")).toBe(tokens("const hello = (name: string) => `Ola ${name}` + 'y'"))
    expect(tokens('const a = <b title="x">one</b>')).toBe(tokens('const a = <b title="y">two words</b>'))
    expect(tokens("const a = 'x' + 1")).not.toBe(tokens("const a = 'x' + 2"))
    expect(tokens('const a = <b>text</b>')).not.toBe(tokens('const a = <i>text</i>'))
  })

  it.each([
    ['PlainForm', ptBR.plain.files, en.plain.files],
    ['ServerForm', ptBR.server.files, en.server.files],
    ['HookForm', ptBR.library.files.slice(1), en.library.files.slice(1)]
  ])('keeps %s the same program in both languages, with only the texts changed', (name, portuguese, english) => {
    expect(portuguese).toHaveLength(1)
    expect(name).toBe(portuguese[0]?.name.replace('.tsx', ''))
    expect(tokens(english[0]?.code ?? '')).toBe(tokens(portuguese[0]?.code ?? ''))
  })
})

const attributes = ['aria-label', 'title', 'placeholder', 'alt']

const textsOf = (language: Language, texts: FormulariosTexts) => {
  const { container, unmount } = renderSite(<Formularios />, { language, page: 'forms', texts, locale: language === 'en' ? enLocale : ptBRLocale, route: paths[language].forms, toasts: true })
  const found = new Set<string>([document.title])
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement?.closest('code, pre, style, script')) found.add((node.textContent ?? '').replace(/\s+/g, ' ').trim())
  }

  container.querySelectorAll('[aria-label], [title], [placeholder], [alt]').forEach((element) => attributes.forEach((attribute) => found.add(element.getAttribute(attribute) ?? '')))

  unmount()

  return [...found].filter((text) => /\p{L}/u.test(text))
}

describe('Nothing left in Portuguese on the forms guide', () => {
  const sameInBoth = ['Enchase', 'GitHub', 'npm', 'register', fieldsWithError.join(', '), 'PlainForm.tsx', 'ServerForm.tsx', 'HookForm.tsx', 'tsx', 'bash']

  it('has no text of the Portuguese page in the English one, except proper nouns, file names, code languages, the register function and the list of component names', () => {
    const portuguese = new Set(textsOf('pt-BR', ptBR))
    const english = textsOf('en', en)

    expect(english.filter((text) => portuguese.has(text) && !sameInBoth.includes(text))).toEqual([])
    expect(english.length).toBeGreaterThan(50)
  })
})
