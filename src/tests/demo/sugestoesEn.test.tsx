import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from '@tests/axe.ts'
import { renderApp, renderSite } from './renderSite.tsx'
import { leftInPortuguese, visibleTexts } from './newsAndSuggestionsGuard.ts'
import { en as locale } from '@locales/en.ts'

import { loginUrl, logoutEndpoint, sessionEndpoint, statusEndpoint, threadEndpoint, voteEndpoint } from '@demo/pages/sugestoes/account.ts'
import { returnKey, returnLife, rememberReturn } from '@demo/pages/sugestoes/loginReturn.ts'
import { commentsEndpoint, issuesEndpoint, listEndpoints } from '@demo/pages/sugestoes/github.ts'
import { apiEndpoint } from '@demo/pages/sugestoes/loadSuggestions.ts'
import { draftKey, intentKey } from '@demo/pages/sugestoes/defaultData.ts'
import ptBR from '@demo/pages/sugestoes/texts/pt-BR.tsx'
import Sugestoes from '@demo/pages/sugestoes/index.tsx'
import en from '@demo/pages/sugestoes/texts/en.tsx'
import { suggestUrl } from '@demo/defaultData.ts'

import type { Suggestion } from '@demo/pages/sugestoes/types.ts'
import type { Thread } from '@demo/pages/sugestoes/comment.ts'
import type { Language } from '@demo/language.ts'

interface Options {
  items?: Suggestion[]
  session?: () => Promise<Response>
  vote?: () => Promise<Response>
  logout?: () => Promise<Response>
  send?: () => Promise<Response>
  move?: () => Promise<Response>
  thread?: () => Promise<Response>
  comment?: () => Promise<Response>
  github?: boolean
}

const suggestion = (id: number, title: string, status: Suggestion['status'], votes: number, extra: Partial<Suggestion> = {}): Suggestion => ({
  id,
  url: `https://github.com/thiagopedro99/enchase/issues/${id}`,
  title,
  text: `Text of ${title}.`,
  kind: 'melhoria',
  votes,
  comments: 2,
  status,
  createdAt: '2026-11-20T12:00:00Z',
  ...extra
})

const items = [
  suggestion(1, 'Code block', 'analise', 31, { kind: 'componente', area: 'CodeBlock' }),
  suggestion(2, 'Sticky columns', 'analise', 1),
  suggestion(3, 'Class wins', 'lancado', 5, { version: '0.23.0' }),
  suggestion(4, 'React 18', 'recusado', 2, { reason: 'React 19 only.', kind: 'correcao' })
]

const thread: Thread = {
  id: 1,
  title: 'Code block',
  url: items[0]?.url ?? '',
  text: 'A block of code with a copy button.',
  locked: false,
  total: 2,
  comments: [
    { id: 11, url: `${items[0]?.url}#issuecomment-11`, author: 'ana', avatarUrl: '', text: 'I need this too.', createdAt: '2026-11-21T10:00:00Z', maintainer: false },
    { id: 13, url: `${items[0]?.url}#issuecomment-13`, author: 'thiagopedro99', avatarUrl: '', text: 'It is on the list.', createdAt: '2026-11-22T10:00:00Z', maintainer: true }
  ]
}

const posted = { id: 501, url: `${items[0]?.url}#issuecomment-501`, author: 'visitor', avatarUrl: '', text: 'On tablets too.', createdAt: '2026-11-26T10:00:00Z', maintainer: false }

const created = suggestion(41, 'Sort the table by keyboard', 'analise', 0, { text: 'I need to sort the columns without a mouse.' })

const reply = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))

const anonymous = () => reply({ user: null })

const signed = (canMove = false) => () => reply({ user: { login: 'visitor', avatarUrl: '' }, voted: [2], canMove })

const serve = ({ items: board = items, session = signed(), vote = () => reply({ voted: true }), logout = () => reply({ user: null }), send = () => reply({ suggestion: created, listed: true }, 201), move = () => reply({ suggestion: { ...board[0], status: 'backlog' } }), thread: read = () => reply(thread), comment = () => reply({ comment: posted }, 201), github = false }: Options = {}) =>
  vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>((input, init) => {
    const url = String(input)

    if (url === apiEndpoint) return init?.method === 'POST' ? send() : github ? reply({}, 404) : reply({ items: board })
    if (url === sessionEndpoint) return session()
    if (url === logoutEndpoint) return logout()
    if (url === statusEndpoint(1)) return move()
    if (url === threadEndpoint(1)) return init?.method === 'POST' ? comment() : read()
    if (/\/vote$/.test(url)) return vote()
    if (url === issuesEndpoint || listEndpoints.includes(url) || url === commentsEndpoint) return reply({}, 500)

    return reply({}, 404)
  })

const renderEnglish = () => renderSite(<Sugestoes />, { language: 'en', route: '/en/suggestions', page: 'suggestions', texts: en, locale, toasts: true })

const renderPortuguese = () => renderSite(<Sugestoes />, { language: 'pt-BR', route: '/sugestoes', page: 'suggestions', texts: ptBR, toasts: true })

const headingLevels = () => screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))

const column = (name: RegExp) => screen.getByRole('region', { name })

const sentTo = (fetcher: ReturnType<typeof serve>, url: string) => fetcher.mock.calls.filter(([input]) => String(input) === url).map(([, init]) => ({ method: init?.method, body: init?.body ? JSON.parse(String(init.body)) : undefined }))

const openSuggest = async (user: ReturnType<typeof userEvent.setup>) => {
  await screen.findByText('@visitor')
  await user.click(screen.getByRole('button', { name: 'Suggest' }))

  return screen.findByRole('dialog', { name: 'Suggest' })
}

const moveTo = async (user: ReturnType<typeof userEvent.setup>, target: RegExp) => {
  await user.click(await screen.findByRole('button', { name: 'Move Code block to' }))
  await user.click(await screen.findByRole('menuitem', { name: target }))
}

const issueContent = [...items.flatMap(({ title, text, area, reason }) => [title, text, area ?? '', reason ?? '']), thread.text, 'I need this too.', 'It is on the list.', 'visitor', '@visitor', '@ana', '@thiagopedro99', 'ana', 'thiagopedro99', 'V', 'A', 'T', created.title, created.text, 'CodeBlock']

const proper = ['Enchase', 'GitHub', 'npm', 'Backlog']

beforeEach(() => {
  window.sessionStorage.clear()
  window.history.replaceState(null, '', '/en/suggestions')
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.history.replaceState(null, '', '/')
  document.documentElement.lang = 'pt-BR'
})

describe('Suggestions board in English', () => {
  it('shows the page, the steps, the toolbar and the columns in English', async () => {
    vi.stubGlobal('fetch', serve({ session: anonymous }))
    renderEnglish()

    expect(screen.getByRole('heading', { level: 1, name: 'What do you want to see in Enchase?' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'How it works' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(expect.arrayContaining([expect.stringContaining('Send a suggestion'), expect.stringContaining('Vote'), expect.stringContaining('Comment'), expect.stringContaining('Follow the card')]))
    expect(await screen.findByRole('link', { name: 'Code block' })).toBeInTheDocument()
    expect(document.title).toBe('Suggestions · Enchase')
    expect(screen.getByRole('heading', { level: 2, name: 'Suggestions board' })).toBeInTheDocument()
    expect(screen.getByText('4 suggestions')).toBeInTheDocument()
    expect(screen.getByLabelText('Search suggestions')).toHaveAttribute('placeholder', 'Title, description or component')

    for (const name of [/Under review/, /Backlog/, /In development/, /Released/, /Won’t do/]) expect(column(name)).toBeInTheDocument()

    expect(within(column(/Released/)).getByText('Released in 0.23.0')).toBeInTheDocument()
    expect(within(column(/Won’t do/)).getByText('React 19 only.')).toBeInTheDocument()
    expect(within(column(/Won’t do/)).getByText('Reason')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Code block' })).toHaveAccessibleDescription('31 votes, 2 comments, issue 1')
    expect(screen.getAllByText(/ago$/).length).toBeGreaterThan(0)
  })

  it('has no axe violations and never skips a heading level', async () => {
    vi.stubGlobal('fetch', serve({ session: anonymous }))

    const { container } = renderEnglish()

    await screen.findByRole('link', { name: 'Code block' })

    expect(await axe(container)).toHaveNoViolations()

    const levels = headingLevels()

    expect(levels.filter((level) => level === 1)).toHaveLength(1)

    levels.slice(1).forEach((level, index) => expect(level - (levels[index] ?? 0)).toBeLessThanOrEqual(1))
  })

  it('filters by type and by text, and sorts, with English names', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ session: anonymous }))
    renderEnglish()
    await screen.findByRole('link', { name: 'Code block' })

    await user.selectOptions(screen.getByRole('combobox', { name: 'Type' }), 'New component')

    expect(screen.getByText('1 suggestion')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sticky columns' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox', { name: 'Type' }), 'All types')
    await user.type(screen.getByLabelText('Search suggestions'), 'sticky')

    expect(screen.getByText('1 suggestion')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveDisplayValue('Most voted')

    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'Most recent')

    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveDisplayValue('Most recent')
  })

  it('says so, in English, when there is nothing on the board and when it cannot load', async () => {
    vi.stubGlobal('fetch', serve({ items: [] }))

    const first = renderEnglish()

    expect(await screen.findByRole('heading', { level: 3, name: 'No suggestions yet' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Make the first suggestion' })).toBeInTheDocument()

    first.unmount()
    window.sessionStorage.clear()
    vi.stubGlobal('fetch', serve({ github: true }))
    renderEnglish()

    const alert = (await screen.findByText('Could not load the suggestions')).closest('[role="alert"]') as HTMLElement

    expect(within(alert).getByText('The request to GitHub failed. Check your connection and try again.')).toBeInTheDocument()
    expect(within(alert).getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(within(alert).getByRole('link', { name: /^See the issues on GitHub/ })).toBeInTheDocument()
  })

  it('keeps the link to GitHub, in English, when the site has no API', async () => {
    vi.stubGlobal('fetch', serve({ session: () => reply({}, 404) }))
    renderEnglish()
    await screen.findByRole('link', { name: 'Code block' })

    expect(screen.getByRole('link', { name: /^Suggest on GitHub/ })).toHaveAttribute('href', suggestUrl)
  })
})

describe('Suggestions sign-in in English', () => {
  it('offers the sign-in in the top bar and remembers that the visitor came from the English page', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ session: anonymous }))
    renderEnglish()

    const link = await screen.findByRole('link', { name: 'Sign in with GitHub' })

    expect(link).toHaveAttribute('href', loginUrl)
    expect(link).toHaveTextContent('Sign in')
    expect(link.closest('[data-slot="navbar"]')).toBeInTheDocument()

    link.addEventListener('click', (event) => event.preventDefault())
    await user.click(link)

    expect(JSON.parse(window.sessionStorage.getItem(returnKey) ?? '{}')).toMatchObject({ language: 'en' })
  })

  it('shows who is signed in, and signs out', async () => {
    const user = userEvent.setup()
    const fetcher = serve()

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()

    expect(await screen.findByText('@visitor')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('link', { name: 'Sign in with GitHub' })).toBeInTheDocument()
    expect(sentTo(fetcher, logoutEndpoint)).toEqual([{ method: 'POST', body: undefined }])
  })

  it('says, in English, that it could not sign out', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ logout: () => reply({}, 500) }))
    renderEnglish()
    await screen.findByText('@visitor')
    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByText('Could not sign out. Try again.')).toBeInTheDocument()
  })

  it('says, in English, that the sign-in with GitHub failed, and takes the notice out of the address', async () => {
    window.history.replaceState(null, '', '/en/suggestions?login=failed')
    vi.stubGlobal('fetch', serve({ session: anonymous }))
    renderEnglish()

    const alert = await screen.findByText('Could not sign in with GitHub')

    expect(alert).toBeInTheDocument()
    expect(screen.getByText('Nothing was changed in your account. Try signing in again.')).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })
})

describe('Suggestions votes in English', () => {
  it('explains the sign-in in a dialog when a visitor who is not signed in votes, and sends no vote', async () => {
    const user = userEvent.setup()
    const fetcher = serve({ session: anonymous })

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()
    await user.click(await screen.findByRole('button', { name: 'Vote for Code block, 31 votes' }))

    const dialog = await screen.findByRole('dialog', { name: 'Sign in to vote' })

    expect(within(dialog).getByText(/A vote is your thumbs up on the GitHub issue/)).toBeInTheDocument()
    expect(within(dialog).getByText(/keeps your session for up to 8 hours/)).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'Sign in with GitHub' })).toHaveAttribute('href', loginUrl)
    expect(within(dialog).getByRole('link', { name: /Open issue #1/ })).toHaveAttribute('href', items[0]?.url)
    expect(await axe(document.body)).toHaveNoViolations()

    await user.click(within(dialog).getByRole('button', { name: 'Not now' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(fetcher.mock.calls.filter(([input]) => /\/vote$/.test(String(input)))).toEqual([])
  })

  it('records the vote of a signed-in visitor and turns it back', async () => {
    const user = userEvent.setup()
    const fetcher = serve()

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()

    expect(await screen.findByRole('button', { name: 'Remove your vote from Sticky columns, 1 vote' })).toHaveAttribute('aria-pressed', 'true')

    const button = screen.getByRole('button', { name: 'Vote for Code block, 31 votes' })

    expect(button).toHaveAttribute('aria-pressed', 'false')

    await user.click(button)

    expect(await screen.findByRole('button', { name: 'Remove your vote from Code block, 32 votes' })).toHaveAttribute('aria-pressed', 'true')
    expect(sentTo(fetcher, voteEndpoint(1))).toEqual([{ method: 'PUT', body: undefined }])

    await user.click(screen.getByRole('button', { name: 'Remove your vote from Code block, 32 votes' }))

    expect(await screen.findByRole('button', { name: 'Vote for Code block, 31 votes' })).toBeInTheDocument()
    expect(sentTo(fetcher, voteEndpoint(1)).map(({ method }) => method)).toEqual(['PUT', 'DELETE'])
  })

  it.each([
    ['the visitor votes too fast', () => reply({ error: 'too many requests' }, 429), 'Too many votes in a short time. Wait a minute and try again.'],
    ['the API fails', () => reply({ error: 'unavailable' }, 502), 'Could not record the vote. Try again.'],
    ['the session ended', () => reply({ error: 'signed out' }, 401), 'Your session ended. Sign in again to vote.']
  ])('takes the vote back and says why, in English, when %s', async (_name, vote, message) => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ vote }))
    renderEnglish()
    await user.click(await screen.findByRole('button', { name: 'Vote for Code block, 31 votes' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Vote for Code block, 31 votes' })).toBeInTheDocument()
  })
})

describe('Suggestions comments in English', () => {
  const openPanel = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(await screen.findByRole('link', { name: 'Code block' }))

    return screen.findByRole('dialog', { name: 'Code block' })
  }

  it('opens the panel with the whole text, the comments and the maintainer, in English', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve())
    renderEnglish()

    const panel = await openPanel(user)

    expect(await within(panel).findByText('A block of code with a copy button.')).toBeInTheDocument()
    expect(within(panel).getByRole('heading', { name: /Comments/ })).toHaveTextContent('2')
    expect(within(panel).getByText('Under review')).toBeInTheDocument()
    expect(within(panel).getByText('Maintainer')).toBeInTheDocument()
    expect(within(panel).getByRole('link', { name: /^View on GitHub/ })).toHaveAttribute('href', items[0]?.url)
    expect(within(panel).getByLabelText('Your comment')).toBeInTheDocument()
    expect(within(panel).getByText('It becomes a public comment on the GitHub issue, under your username.')).toBeInTheDocument()
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('posts the comment of a signed-in visitor and shows it', async () => {
    const user = userEvent.setup()
    const fetcher = serve()

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()

    const panel = await openPanel(user)

    await user.click(await within(panel).findByLabelText('Your comment'))
    await user.paste('On tablets too.')
    await user.click(within(panel).getByRole('button', { name: 'Comment' }))

    expect(await within(panel).findByText('On tablets too.')).toBeInTheDocument()
    expect(sentTo(fetcher, threadEndpoint(1)).filter(({ method }) => method === 'POST')).toEqual([{ method: 'POST', body: { text: 'On tablets too.' } }])
  })

  it.each([
    ['the text is too short', () => reply({}, 500), 'x', 'Write between 2 and 2000 characters.'],
    ['the issue is locked', () => reply({ error: 'locked' }, 409), 'Hello there', 'Comments on this suggestion were closed on GitHub.'],
    ['the visitor comments too fast', () => reply({ error: 'too many requests' }, 429), 'Hello there', 'Too many comments in a short time. Wait a minute and try again.'],
    ['the visitor sent too many today', () => reply({ error: 'daily limit' }, 429), 'Hello there', 'You have already sent 30 comments in the last 24 hours. Try again later.'],
    ['the API fails', () => reply({ error: 'unavailable' }, 502), 'Hello there', 'Could not send the comment. Try again.']
  ])('says why, in English, when %s', async (_name, comment, text, message) => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ comment }))
    renderEnglish()

    const panel = await openPanel(user)

    await user.click(await within(panel).findByLabelText('Your comment'))
    await user.paste(text)
    await user.click(within(panel).getByRole('button', { name: 'Comment' }))

    const alert = await within(panel).findByRole('alert')

    expect(within(alert).getByText('The comment was not sent')).toBeInTheDocument()
    expect(within(alert).getByText(message)).toBeInTheDocument()
  })

  it('invites a visitor who is not signed in to sign in to comment', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ session: anonymous }))
    renderEnglish()

    const panel = await openPanel(user)

    expect(await within(panel).findByText('Sign in with GitHub to comment without leaving the site.')).toBeInTheDocument()
    expect(within(panel).getByRole('link', { name: 'Sign in with GitHub' })).toHaveAttribute('href', loginUrl)
  })

  it('says, in English, that the suggestion is not on the board and that the comments did not load', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ thread: () => reply({ error: 'not found' }, 404) }))

    const first = renderEnglish()

    await openPanel(user)

    expect(await screen.findByText('This suggestion is not on the board')).toBeInTheDocument()

    first.unmount()
    vi.stubGlobal('fetch', serve({ thread: () => reply({ error: 'unavailable' }, 502) }))
    renderEnglish()
    await user.click(await screen.findByRole('link', { name: 'Code block' }))

    expect(await screen.findByText('Could not load the comments')).toBeInTheDocument()
  })
})

describe('Suggestions form in English', () => {
  const fill = async (user: ReturnType<typeof userEvent.setup>, dialog: HTMLElement, title = 'Sort the table by keyboard', need = 'I need to sort the columns without a mouse.') => {
    await user.click(within(dialog).getByRole('textbox', { name: /Title/ }))
    await user.paste(title)
    await user.click(within(dialog).getByRole('textbox', { name: /What you need/ }))
    await user.paste(need)
  }

  it('asks a visitor who is not signed in to sign in before suggesting', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ session: anonymous }))
    renderEnglish()
    await user.click(await screen.findByRole('button', { name: 'Suggest' }))

    const dialog = await screen.findByRole('dialog', { name: 'Sign in to suggest' })
    const link = within(dialog).getByRole('link', { name: 'Sign in with GitHub' })

    expect(within(dialog).getByText(/becomes a public issue on GitHub/)).toBeInTheDocument()

    link.addEventListener('click', (event) => event.preventDefault())
    await user.click(link)

    expect(window.sessionStorage.getItem(intentKey)).toBe('1')
    expect(JSON.parse(window.sessionStorage.getItem(returnKey) ?? '{}')).toMatchObject({ language: 'en' })
  })

  it('shows the form in English, with the types, the labels and the note', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve())
    renderEnglish()

    const dialog = await openSuggest(user)

    expect(within(dialog).getByRole('radiogroup', { name: 'Type' })).toBeInTheDocument()
    expect(within(dialog).getByRole('radio', { name: 'Improvement' })).toBeChecked()
    expect(within(dialog).getByRole('radio', { name: 'New component' })).toBeInTheDocument()
    expect(within(dialog).getByRole('textbox', { name: /Title/ })).toHaveAccessibleDescription('A short phrase, like “Sticky columns in the table”.')
    expect(within(dialog).getByRole('textbox', { name: /How you imagine it \(optional\)/ })).toBeInTheDocument()
    expect(within(dialog).getByText(/Each person can send up to 3 per day/)).toBeInTheDocument()

    await user.click(within(dialog).getByRole('radio', { name: 'Fix' }))

    expect(within(dialog).getByRole('textbox', { name: /What happened, and what you expected/ })).toBeInTheDocument()
    expect(within(dialog).getByRole('textbox', { name: /How to reproduce it \(optional\)/ })).toBeInTheDocument()
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('says what is missing, in English, and sends nothing', async () => {
    const user = userEvent.setup()
    const fetcher = serve()

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()

    const dialog = await openSuggest(user)

    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))

    expect(within(dialog).getAllByText('Fill in this field.')).toHaveLength(2)

    await user.click(within(dialog).getByRole('textbox', { name: /Title/ }))
    await user.paste('Short')
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))

    expect(within(dialog).getByText('Write at least 8 characters.')).toBeInTheDocument()
    expect(sentTo(fetcher, apiEndpoint).filter(({ method }) => method === 'POST')).toEqual([])
  })

  it('sends the suggestion, thanks the visitor in English and puts the card on the board', async () => {
    const user = userEvent.setup()
    const fetcher = serve()

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()

    const dialog = await openSuggest(user)

    await fill(user, dialog)
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))

    expect(await screen.findByText('Suggestion sent. It is already in Under review.')).toBeInTheDocument()
    expect(sentTo(fetcher, apiEndpoint).filter(({ method }) => method === 'POST')).toEqual([{ method: 'POST', body: { kind: 'melhoria', title: 'Sort the table by keyboard', need: 'I need to sort the columns without a mouse.', proposal: '' } }])
    expect(await within(column(/Under review/)).findByRole('link', { name: 'Sort the table by keyboard' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem(draftKey)).toBeNull()
  })

  it('says, in English, that the card is not on the board until it is reviewed', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ send: () => reply({ suggestion: created, listed: false }, 201) }))
    renderEnglish()

    const dialog = await openSuggest(user)

    await fill(user, dialog)
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))

    expect(await screen.findByText('Suggestion sent. It will appear for everyone on the board once it is reviewed.')).toBeInTheDocument()
  })

  it.each([
    ['the visitor sends too fast', () => reply({ error: 'too many requests' }, 429), 'Too many submissions in a short time. Wait a minute and try again.'],
    ['the visitor sent too many today', () => reply({ error: 'daily limit' }, 429), 'You have already sent 3 suggestions in the last 24 hours. Try again later.'],
    ['the session ended', () => reply({ error: 'signed out' }, 401), 'Your session ended. Sign in again to send: what you wrote is saved.'],
    ['the API fails', () => reply({ error: 'unavailable' }, 502), 'Could not send the suggestion. Try again.']
  ])('says why, in English, when %s', async (_name, send, message) => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ send }))
    renderEnglish()

    const dialog = await openSuggest(user)

    await fill(user, dialog)
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))

    const alert = await within(dialog).findByRole('alert')

    expect(within(alert).getByText('The suggestion was not sent')).toBeInTheDocument()
    expect(within(alert).getByText(message)).toBeInTheDocument()
  })

  it('shows the problems that the API finds, in English', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ send: () => reply({ error: 'invalid', problems: { title: 'long' } }, 422) }))
    renderEnglish()

    const dialog = await openSuggest(user)

    await fill(user, dialog)
    await user.click(within(dialog).getByRole('button', { name: 'Send suggestion' }))

    expect(await within(dialog).findByText('Use at most 120 characters.')).toBeInTheDocument()
  })

  it('suggests a vote instead of a repeated suggestion, in English', async () => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve())
    renderEnglish()

    const dialog = await openSuggest(user)

    await user.click(within(dialog).getByRole('textbox', { name: /Title/ }))
    await user.paste('Sticky columns')

    expect(await within(dialog).findByText('Is there something similar already? A vote counts for more than a repeated suggestion.')).toBeInTheDocument()
    expect(within(dialog).getByText('1 vote')).toBeInTheDocument()
  })
})

describe('Suggestions moves in English', () => {
  it('moves a card to another column at once and tells the API', async () => {
    const user = userEvent.setup()
    const fetcher = serve({ session: signed(true) })

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()
    await moveTo(user, /Backlog/)

    await waitFor(() => expect(within(column(/Backlog/)).getByRole('link', { name: 'Code block' })).toBeInTheDocument())
    expect(sentTo(fetcher, statusEndpoint(1))).toEqual([{ method: 'PUT', body: { status: 'backlog' } }])
  })

  it('gives no handle and no menu to a visitor who may not move cards', async () => {
    vi.stubGlobal('fetch', serve({ session: signed(false) }))
    renderEnglish()
    await screen.findByText('@visitor')

    expect(screen.queryByRole('button', { name: /^Move / })).not.toBeInTheDocument()
  })

  it('asks the version before it releases a card, in English', async () => {
    const user = userEvent.setup()
    const fetcher = serve({ session: signed(true) })

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()
    await moveTo(user, /Released/)

    const dialog = await screen.findByRole('dialog', { name: 'In which version did it ship?' })

    expect(within(dialog).getByText('The issue is closed with the milestone of that version.')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Move to Released' }))

    expect(within(dialog).getByText('Fill in this field.')).toBeInTheDocument()

    await user.type(within(dialog).getByRole('textbox', { name: /Version/ }), 'soon')
    await user.click(within(dialog).getByRole('button', { name: 'Move to Released' }))

    expect(within(dialog).getByText('Use the version number, like 0.27.0.')).toBeInTheDocument()
    expect(sentTo(fetcher, statusEndpoint(1))).toEqual([])
  })

  it('asks the reason before it declines a card, in English', async () => {
    const user = userEvent.setup()
    const fetcher = serve({ session: signed(true), move: () => reply({ suggestion: { ...items[0], status: 'recusado', reason: 'Too short to serve.' } }) })

    vi.stubGlobal('fetch', fetcher)
    renderEnglish()
    await moveTo(user, /Won’t do/)

    const dialog = await screen.findByRole('dialog', { name: 'Why won’t we do it?' })

    expect(within(dialog).getByText('It becomes a comment from you on the issue and shows on the card.')).toBeInTheDocument()

    await user.type(within(dialog).getByRole('textbox', { name: /Reason/ }), 'Short')
    await user.click(within(dialog).getByRole('button', { name: 'Move to Won’t do' }))

    expect(within(dialog).getByText('Write at least 10 characters.')).toBeInTheDocument()

    await user.type(within(dialog).getByRole('textbox', { name: /Reason/ }), ' to serve.')
    await user.click(within(dialog).getByRole('button', { name: 'Move to Won’t do' }))

    await waitFor(() => expect(within(column(/Won’t do/)).getByText('Too short to serve.')).toBeInTheDocument())
    expect(sentTo(fetcher, statusEndpoint(1))).toEqual([{ method: 'PUT', body: { status: 'recusado', version: '', reason: 'Short to serve.' } }])
  })

  it.each([
    ['the API fails', () => reply({ error: 'unavailable' }, 502), 'Could not move the card. It went back to its original column.'],
    ['the visitor may not move', () => reply({ error: 'forbidden' }, 403), 'You do not have permission to move the cards.'],
    ['the maintainer moves too fast', () => reply({ error: 'too many requests' }, 429), 'Too many moves in a short time. Wait a minute and try again.'],
    ['the session ended', () => reply({ error: 'signed out' }, 401), 'Your session ended. Sign in again to move the cards.']
  ])('puts the card back and says why, in English, when %s', async (_name, move, message) => {
    const user = userEvent.setup()

    vi.stubGlobal('fetch', serve({ session: signed(true), move }))
    renderEnglish()
    await moveTo(user, /Backlog/)

    expect(await screen.findByText(message)).toBeInTheDocument()
    await waitFor(() => expect(within(column(/Under review/)).getByRole('link', { name: 'Code block' })).toBeInTheDocument())
  })
})

describe('Suggestions sign-in return', () => {
  const visit = (address: string) => window.history.replaceState(null, '', address)

  it('takes a visitor who signed in from the English page back to the English page, with the rest of the address', async () => {
    rememberReturn('en')
    visit('/sugestoes?login=failed')
    vi.stubGlobal('fetch', serve({ session: anonymous }))
    await renderApp()

    expect(await screen.findByRole('heading', { level: 1, name: 'What do you want to see in Enchase?' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/en/suggestions')
    expect(await screen.findByText('Could not sign in with GitHub')).toBeInTheDocument()
    expect(window.sessionStorage.getItem(returnKey)).toBeNull()
    expect(document.documentElement.lang).toBe('en')
  })

  it('leaves a visitor who signed in from the Portuguese page where the Worker sent them', async () => {
    rememberReturn('pt-BR')
    visit('/sugestoes')
    vi.stubGlobal('fetch', serve({ session: signed() }))
    await renderApp()

    expect(await screen.findByRole('heading', { level: 1, name: 'O que você quer ver na Enchase?' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/sugestoes')
    expect(window.sessionStorage.getItem(returnKey)).toBeNull()
  })

  it('takes a visitor who signed in from the Portuguese page back to Portuguese, even when the address says English', async () => {
    rememberReturn('pt-BR')
    visit('/en/suggestions')
    vi.stubGlobal('fetch', serve({ session: signed() }))
    await renderApp()

    expect(await screen.findByRole('heading', { level: 1, name: 'O que você quer ver na Enchase?' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/sugestoes')
  })

  it('ignores a memory that is older than the login can last, and forgets it', async () => {
    window.sessionStorage.setItem(returnKey, JSON.stringify({ language: 'en', at: Date.now() - returnLife - 1000 }))
    visit('/sugestoes')
    vi.stubGlobal('fetch', serve({ session: anonymous }))
    await renderApp()

    expect(await screen.findByRole('heading', { level: 1, name: 'O que você quer ver na Enchase?' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/sugestoes')
  })

  it.each(['not json', '{"language":"fr","at":1}', 'null'])('ignores a memory that it cannot read (%s)', async (stored) => {
    window.sessionStorage.setItem(returnKey, stored)
    visit('/sugestoes')
    vi.stubGlobal('fetch', serve({ session: anonymous }))
    await renderApp()

    expect(await screen.findByRole('heading', { level: 1, name: 'O que você quer ver na Enchase?' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/sugestoes')
  })

  it('shows the English address in English, with no notice of a missing translation', async () => {
    visit('/en/suggestions')
    vi.stubGlobal('fetch', serve({ session: anonymous }))
    await renderApp()

    expect(screen.getByRole('heading', { level: 1, name: 'What do you want to see in Enchase?' })).toBeInTheDocument()
    expect(screen.queryByText('This page has not been translated yet')).not.toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByRole('link', { name: 'Português' })).toHaveAttribute('href', '/sugestoes')
  })
})

const walk = async (language: Language) => {
  const found = new Set<string>()
  const user = userEvent.setup()
  const texts = language === 'en' ? en : ptBR
  const show = language === 'en' ? renderEnglish : renderPortuguese
  const render = () => {
    window.sessionStorage.clear()

    return show()
  }
  const names = language === 'en' ? { move: 'Move Code block to', moveLabel: /Backlog/ } : { move: 'Mover Code block para', moveLabel: /Backlog/ }
  const take = () => visibleTexts().forEach((text) => found.add(text))

  vi.stubGlobal('fetch', serve({ session: signed(true) }))

  const maintainer = render()

  await screen.findByText('@visitor')
  take()
  await user.click(screen.getByRole('button', { name: texts.toolbar.suggest }))

  const form = await screen.findByRole('dialog', { name: texts.suggest.title })

  await user.click(within(form).getByRole('button', { name: texts.suggest.send }))
  await user.click(within(form).getByRole('radio', { name: texts.kinds.correcao }))
  await user.click(within(form).getByRole('textbox', { name: new RegExp(texts.suggest.titleLabel) }))
  await user.paste('Sticky columns')
  take()
  await user.click(within(form).getByRole('button', { name: texts.suggest.cancel }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  await user.click(screen.getByRole('link', { name: 'Code block' }))
  await screen.findByRole('dialog', { name: 'Code block' })
  await screen.findByText(thread.text)
  take()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  await user.click(await screen.findByRole('button', { name: names.move }))
  await user.click(await screen.findByRole('menuitem', { name: /^.*(Released|Lançado).*$/ }))

  const release = await screen.findByRole('dialog')

  await user.click(within(release).getByRole('button', { name: texts.move.moveToReleased }))
  take()
  await user.click(within(release).getByRole('button', { name: texts.move.cancel }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  maintainer.unmount()

  window.history.replaceState(null, '', '/?login=failed')
  vi.stubGlobal('fetch', serve({ session: anonymous }))

  const visitor = render()

  await screen.findByRole('link', { name: texts.account.signInLabel })
  await user.click(screen.getByRole('button', { name: texts.card.vote(false, 'Code block', texts.card.votes(31)) }))
  await screen.findByRole('dialog')
  take()
  await user.click(screen.getByRole('button', { name: texts.login.later }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  await user.click(screen.getByRole('link', { name: 'Code block' }))
  await screen.findByText(texts.panel.signInHint)
  take()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  visitor.unmount()

  vi.stubGlobal('fetch', serve({ items: [], session: anonymous }))

  const empty = render()

  await screen.findByRole('heading', { level: 3, name: texts.empty.title })
  take()
  empty.unmount()

  vi.stubGlobal('fetch', serve({ github: true }))

  const failed = render()

  await screen.findByText(texts.failure.title)
  take()
  failed.unmount()

  return Array.from(found)
}

describe('Suggestions page, nothing left in Portuguese', () => {
  it('has no text of the English page that is the same as in the Portuguese page, besides the content of the issues and the proper nouns', async () => {
    const inPortuguese = await walk('pt-BR')

    vi.unstubAllGlobals()
    window.sessionStorage.clear()

    const inEnglish = await walk('en')

    expect(inEnglish.length).toBeGreaterThan(60)
    expect(leftInPortuguese(inPortuguese, inEnglish, [...issueContent, ...proper])).toEqual([])
  }, 60000)
})
