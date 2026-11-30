import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'
import { createRef } from 'react'

import { CodeBlock } from '@components/common/CodeBlock/index.tsx'
import { en } from '@locales/en.ts'

const code = "const total = items.reduce((sum, item) => sum + item.price, 0)\nconsole.log('total', total)"

const slotsOf = (container: HTMLElement, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]

const slotOf = (container: HTMLElement, name: string) => slotsOf(container, name)[0]

const stubClipboard = (writeText: (text: string) => Promise<void>) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

const press = async (button: HTMLElement) => {
  fireEvent.click(button)
  await act(() => vi.advanceTimersByTimeAsync(0))
}

const removeClipboard = () => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })

const overflowing = (on: boolean) => {
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get: () => (on ? 500 : 0) })
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, get: () => (on ? 500 : 0) })
}

const releaseOverflow = () => {
  delete (HTMLElement.prototype as { scrollWidth?: number }).scrollWidth
  delete (HTMLElement.prototype as { scrollHeight?: number }).scrollHeight
}

describe('CodeBlock', () => {
  afterEach(() => {
    vi.useRealTimers()
    releaseOverflow()
  })

  it('is a figure with a bar, a pre and a code, and shows the code as plain text', () => {
    const { container } = renderWithProviders(<CodeBlock code={code} label="total.ts" language="TypeScript" />)
    const root = slotOf(container, 'code-block')

    expect(root.tagName).toBe('FIGURE')
    expect(slotOf(container, 'code-block-header').tagName).toBe('FIGCAPTION')
    expect(slotOf(container, 'code-block-pre').tagName).toBe('PRE')
    expect(slotOf(container, 'code-block-code').tagName).toBe('CODE')
    expect(slotOf(container, 'code-block-pre')).toContainElement(slotOf(container, 'code-block-code'))
    expect(slotOf(container, 'code-block-code').textContent).toBe(code)
    expect([...root.children].map((child) => child.getAttribute('data-slot') ?? child.tagName)).toEqual(['code-block-header', 'code-block-pre', 'visually-hidden'])
  })

  it('shows the children in place of the plain text, with the spans of the caller', () => {
    const { container } = renderWithProviders(
      <CodeBlock code="const a = 1">
        <span data-token="keyword">const</span> a <span data-token="punctuation">=</span> <span data-token="number">1</span>
      </CodeBlock>
    )
    const block = slotOf(container, 'code-block-code')

    expect(block.textContent).toBe('const a = 1')
    expect(block.querySelectorAll('[data-token]')).toHaveLength(3)
    expect(block.querySelector('[data-token="keyword"]')).toHaveTextContent('const')
  })

  it('renders the code as text, never as markup', () => {
    const { container } = renderWithProviders(<CodeBlock code={'<img src=x onerror="alert(1)"><b>bold</b>'} />)

    expect(slotOf(container, 'code-block-code').querySelector('img, b')).toBeNull()
    expect(slotOf(container, 'code-block-code').textContent).toBe('<img src=x onerror="alert(1)"><b>bold</b>')
  })

  it('keeps the whitespace and the line breaks of the code', () => {
    const { container } = renderWithProviders(<CodeBlock code={'if (a) {\n  b()\n}'} />)

    expect(slotOf(container, 'code-block-code').textContent).toBe('if (a) {\n  b()\n}')
  })

  it('shows the label, the language and the copy button in the bar, in that order', () => {
    const { container } = renderWithProviders(<CodeBlock code={code} label="total.ts" language="TypeScript" />)
    const header = slotOf(container, 'code-block-header')

    expect([...header.children].map((child) => child.getAttribute('data-slot'))).toEqual(['code-block-label', 'code-block-language', 'code-block-copy'])
    expect(slotOf(container, 'code-block-label')).toHaveTextContent('total.ts')
    expect(slotOf(container, 'code-block-language')).toHaveTextContent('TypeScript')
  })

  it('accepts a node as the label', () => {
    renderWithProviders(<CodeBlock code={code} label={<em>total.ts</em>} />)

    expect(screen.getByText('total.ts').tagName).toBe('EM')
  })

  it('has a bar with only the copy button when there is no label and no language', () => {
    const { container } = renderWithProviders(<CodeBlock code={code} />)

    expect(slotsOf(container, 'code-block-header')).toHaveLength(1)
    expect(slotsOf(container, 'code-block-label')).toHaveLength(0)
    expect(slotsOf(container, 'code-block-language')).toHaveLength(0)
    expect(slotsOf(container, 'code-block-copy')).toHaveLength(1)
  })

  it('has no bar, no button and no live region with copy={false} and no label and no language', () => {
    const { container } = renderWithProviders(<CodeBlock code={code} copy={false} />)

    expect(slotsOf(container, 'code-block-header')).toHaveLength(0)
    expect(slotsOf(container, 'code-block-copy')).toHaveLength(0)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByRole('figure')).toBeInTheDocument()
  })

  it('keeps the bar for a label alone, or a language alone, with copy={false}', () => {
    const { container } = renderWithProviders(
      <>
        <CodeBlock code={code} copy={false} label="total.ts" />
        <CodeBlock code={code} copy={false} language="ts" />
      </>
    )

    expect(slotsOf(container, 'code-block-header')).toHaveLength(2)
    expect(slotsOf(container, 'code-block-copy')).toHaveLength(0)
  })

  it('draws no label element for an empty label and no language element for an empty language', () => {
    const { container } = renderWithProviders(<CodeBlock code={code} label="" language="" />)

    expect(slotsOf(container, 'code-block-label')).toHaveLength(0)
    expect(slotsOf(container, 'code-block-language')).toHaveLength(0)
  })

  it('names the figure by its label', () => {
    renderWithProviders(<CodeBlock code={code} label="total.ts" />)

    expect(screen.getByRole('figure', { name: 'total.ts' })).toBeInTheDocument()
  })

  it('puts the code always from the left to the right, whatever the direction of the page', () => {
    const { container } = renderWithProviders(
      <div dir="rtl">
        <CodeBlock code={code} label="total.ts" />
      </div>
    )

    expect(slotOf(container, 'code-block-pre')).toHaveAttribute('dir', 'ltr')
  })

  it('wraps the long lines only with wrap', () => {
    const { rerender } = renderWithProviders(<CodeBlock code={code} data-testid="root" />)

    expect(screen.getByTestId('root')).not.toHaveAttribute('data-wrap')

    rerender(<CodeBlock code={code} wrap data-testid="root" />)

    expect(screen.getByTestId('root')).toHaveAttribute('data-wrap')
  })

  it('does not take the focus when the code does not scroll', async () => {
    const user = userEvent.setup()
    const { container } = renderWithProviders(
      <>
        <CodeBlock code={code} copy={false} label="total.ts" />
        <button type="button">After</button>
      </>
    )

    expect(slotOf(container, 'code-block-pre')).not.toHaveAttribute('tabindex')
    expect(slotOf(container, 'code-block-pre')).not.toHaveAttribute('role')

    await user.tab()

    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('takes the focus when the code scrolls, and is named by the label', async () => {
    overflowing(true)
    const user = userEvent.setup()
    const { container } = renderWithProviders(<CodeBlock code={code} copy={false} label="total.ts" />)
    const pre = slotOf(container, 'code-block-pre')

    expect(pre).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('group', { name: 'total.ts' })).toBe(pre)

    await user.tab()

    expect(pre).toHaveFocus()
  })

  it('names a scrolling code with the default name of the language when there is no label', () => {
    overflowing(true)
    const { container, rerender } = renderWithProviders(<CodeBlock code={code} />)

    expect(slotOf(container, 'code-block-pre')).toHaveAttribute('aria-label', 'Código')

    rerender(<CodeBlock code={code} labels={{ code: 'Listagem' }} />)

    expect(screen.getByRole('group', { name: 'Listagem' })).toBeInTheDocument()
  })

  it('gives the default name in English with an English locale', () => {
    overflowing(true)
    renderWithProviders(<CodeBlock code={code} />, { locale: en })

    expect(screen.getByRole('group', { name: 'Code' })).toBeInTheDocument()
  })

  it('has no line numbers by default', () => {
    const { container } = renderWithProviders(<CodeBlock code={code} />)

    expect(slotsOf(container, 'code-block-line-number')).toHaveLength(0)
  })

  it('numbers every line with showLineNumbers, keeps the numbers out of the accessibility tree and sets the width of the gutter', () => {
    const { container } = renderWithProviders(<CodeBlock code={Array.from({ length: 12 }, (_, index) => `line ${index + 1}`).join('\n')} showLineNumbers />)
    const numbers = slotsOf(container, 'code-block-line-number')

    expect(numbers.map((number) => number.textContent)).toEqual(Array.from({ length: 12 }, (_, index) => String(index + 1)))

    for (const number of numbers) expect(number).toHaveAttribute('aria-hidden', 'true')

    expect(slotOf(container, 'code-block-code').style.getPropertyValue('--code-block-digits')).toBe('2')
  })

  it('does not count the line break at the end of the code as another line', () => {
    const { container } = renderWithProviders(<CodeBlock code={'a\nb\n'} showLineNumbers />)

    expect(slotsOf(container, 'code-block-line-number')).toHaveLength(2)
  })

  it('numbers an empty line and a single line of code', () => {
    const { container } = renderWithProviders(
      <>
        <CodeBlock code={'a\n\nb'} showLineNumbers />
        <CodeBlock code="only" showLineNumbers />
      </>
    )

    expect(slotsOf(container, 'code-block-line-number').map((number) => number.textContent)).toEqual(['1', '2', '3', '1'])
  })

  it('splits the children at the line breaks, even inside a span, and keeps the tokens', () => {
    const { container } = renderWithProviders(
      <CodeBlock code={'/* one\ntwo */\nconst a = 1'} showLineNumbers>
        <span data-token="comment">{'/* one\ntwo */'}</span>
        {'\n'}
        <span data-token="keyword">const</span> a = <span data-token="number">1</span>
      </CodeBlock>
    )
    const lines = [...slotOf(container, 'code-block-code').children] as HTMLElement[]

    expect(lines).toHaveLength(3)
    expect(lines.map((line) => line.textContent)).toEqual(['1/* one', '2two */', '3const a = 1'])
    expect(within(lines[0]).getByText('/* one')).toHaveAttribute('data-token', 'comment')
    expect(within(lines[1]).getByText('two */')).toHaveAttribute('data-token', 'comment')
    expect(within(lines[2]).getByText('const')).toHaveAttribute('data-token', 'keyword')
  })

  it('copies the code with the clipboard, without the numbers and with the text of the code prop', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn(async () => undefined)
    stubClipboard(writeText)

    renderWithProviders(
      <CodeBlock code={code} showLineNumbers>
        <span data-token="keyword">highlighted</span>
      </CodeBlock>
    )

    await user.click(screen.getByRole('button', { name: 'Copiar código' }))

    expect(writeText).toHaveBeenCalledTimes(1)
    expect(writeText).toHaveBeenCalledWith(code)
  })

  it('shows the copied state for a moment, announces it, and goes back', async () => {
    vi.useFakeTimers()
    stubClipboard(async () => undefined)
    const { container } = renderWithProviders(<CodeBlock code={code} />)
    const button = screen.getByRole('button', { name: 'Copiar código' })

    expect(button).toHaveAttribute('data-state', 'idle')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    await press(button)

    expect(button).toHaveAttribute('data-state', 'copied')
    expect(screen.getByRole('status')).toHaveTextContent('Código copiado')
    expect(slotOf(container, 'code-block-copy').querySelector('svg')).toHaveAttribute('data-icon', 'check')

    await act(() => vi.advanceTimersByTimeAsync(1999))

    expect(button).toHaveAttribute('data-state', 'copied')

    await act(() => vi.advanceTimersByTimeAsync(1))

    expect(button).toHaveAttribute('data-state', 'idle')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('keeps the name of the button when it is copied, so the live region is the only announcement', async () => {
    const user = userEvent.setup()
    stubClipboard(async () => undefined)
    renderWithProviders(<CodeBlock code={code} />)

    await user.click(screen.getByRole('button', { name: 'Copiar código' }))

    expect(screen.getByRole('button', { name: 'Copiar código' })).toBeInTheDocument()
  })

  it('starts the wait again when it is copied twice in a row', async () => {
    vi.useFakeTimers()
    stubClipboard(async () => undefined)
    renderWithProviders(<CodeBlock code={code} />)
    const button = screen.getByRole('button', { name: 'Copiar código' })

    await press(button)
    await act(() => vi.advanceTimersByTimeAsync(1500))
    await press(button)
    await act(() => vi.advanceTimersByTimeAsync(1500))

    expect(button).toHaveAttribute('data-state', 'copied')

    await act(() => vi.advanceTimersByTimeAsync(600))

    expect(button).toHaveAttribute('data-state', 'idle')
  })

  it('announces the failure, and does not throw, when the clipboard refuses', async () => {
    const user = userEvent.setup()
    stubClipboard(() => Promise.reject(new DOMException('Denied', 'NotAllowedError')))
    renderWithProviders(<CodeBlock code={code} />)
    const button = screen.getByRole('button', { name: 'Copiar código' })

    await user.click(button)

    expect(button).toHaveAttribute('data-state', 'failed')
    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível copiar')
  })

  it('announces the failure, and does not throw, when there is no clipboard in the browser', async () => {
    const user = userEvent.setup()
    removeClipboard()
    renderWithProviders(<CodeBlock code={code} />)

    await user.click(screen.getByRole('button', { name: 'Copiar código' }))

    expect(screen.getByRole('button', { name: 'Copiar código' })).toHaveAttribute('data-state', 'failed')
    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível copiar')
  })

  it('announces the failure when the clipboard throws at once', async () => {
    const user = userEvent.setup()
    stubClipboard(() => {
      throw new Error('boom')
    })
    renderWithProviders(<CodeBlock code={code} />)

    await user.click(screen.getByRole('button', { name: 'Copiar código' }))

    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível copiar')
  })

  it('clears the timer when it unmounts, and does not touch the state after it', async () => {
    vi.useFakeTimers()
    stubClipboard(async () => undefined)
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { unmount } = renderWithProviders(<CodeBlock code={code} />)

    await press(screen.getByRole('button', { name: 'Copiar código' }))

    expect(vi.getTimerCount()).toBe(1)

    unmount()

    expect(vi.getTimerCount()).toBe(0)

    await act(() => vi.advanceTimersByTimeAsync(5000))

    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('does not start a timer when the clipboard answers after it unmounted', async () => {
    vi.useFakeTimers()
    let release: () => void = () => undefined
    stubClipboard(() => new Promise<void>((resolve) => (release = resolve)))
    const { unmount } = renderWithProviders(<CodeBlock code={code} />)

    await press(screen.getByRole('button', { name: 'Copiar código' }))
    unmount()
    release()
    await act(() => vi.advanceTimersByTimeAsync(0))

    expect(vi.getTimerCount()).toBe(0)
  })

  it('writes the texts in English with an English locale and takes them from labels', async () => {
    const user = userEvent.setup()
    stubClipboard(async () => undefined)
    const { unmount } = renderWithProviders(<CodeBlock code={code} />, { locale: en })

    await user.click(screen.getByRole('button', { name: 'Copy code' }))

    expect(screen.getByRole('status')).toHaveTextContent('Code copied')

    unmount()
    renderWithProviders(<CodeBlock code={code} labels={{ copy: 'Copiar', copied: 'Pronto' }} />)

    await user.click(screen.getByRole('button', { name: 'Copiar' }))

    expect(screen.getByRole('status')).toHaveTextContent('Pronto')
  })

  it('does not pass its own props to the page as attributes', () => {
    renderWithProviders(<CodeBlock code={code} label="total.ts" language="ts" copy={false} showLineNumbers wrap labels={{ copy: 'x' }} data-testid="root" />)
    const root = screen.getByTestId('root')

    for (const name of ['code', 'label', 'language', 'copy', 'showlinenumbers', 'showLineNumbers', 'wrap', 'labels']) expect(root, name).not.toHaveAttribute(name)
  })

  it('has no axe violations with every part, with line numbers and with the code scrolling', async () => {
    overflowing(true)
    const { container } = renderWithProviders(
      <main>
        <CodeBlock code={code} label="total.ts" language="TypeScript" showLineNumbers>
          <span data-token="keyword">const</span> total
        </CodeBlock>
        <CodeBlock code={code} />
        <CodeBlock code={code} copy={false} label={<strong>Node label</strong>} wrap />
      </main>
    )

    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations in the other states', async () => {
    const user = userEvent.setup()
    stubClipboard(() => Promise.reject(new Error('no')))
    const { container } = renderWithProviders(
      <main>
        <CodeBlock code={code} copy={false} />
        <CodeBlock code={code} language="ts" />
      </main>
    )

    await user.click(screen.getAllByRole('button', { name: 'Copiar código' })[0])

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('CodeBlock contract', () => {
  beforeEach(() => {
    releaseOverflow()
  })

  it('marks the root and every part with a data-slot', () => {
    const { container } = renderWithProviders(<CodeBlock code={code} label="total.ts" language="ts" showLineNumbers />)

    for (const part of ['code-block', 'code-block-header', 'code-block-label', 'code-block-language', 'code-block-copy', 'code-block-pre', 'code-block-code', 'code-block-line-number']) {
      expect(slotOf(container, part), part).toBeInTheDocument()
    }
  })

  it('keeps the caller className last and lets the caller style win', () => {
    renderWithProviders(<CodeBlock code={code} className="mine" style={{ color: 'red' }} data-testid="root" />)
    const root = screen.getByTestId('root')

    expect(root.className.split(' ').at(-1)).toBe('mine')
    expect(root.style.color).toBe('red')
  })

  it('keeps the data-slot of the library and passes the other attributes to the root', () => {
    renderWithProviders(<CodeBlock code={code} data-slot="mine" id="snippet" aria-describedby="note" />)
    const root = document.getElementById('snippet') as HTMLElement

    expect(root).toHaveAttribute('data-slot', 'code-block')
    expect(root).toHaveAttribute('aria-describedby', 'note')
  })

  it('lets the caller name the figure with its own aria-labelledby', () => {
    renderWithProviders(
      <>
        <p id="name">Our name</p>
        <CodeBlock code={code} label="total.ts" aria-labelledby="name" />
      </>
    )

    expect(screen.getByRole('figure', { name: 'Our name' })).toBeInTheDocument()
  })

  it('gives the ref the root figure', () => {
    const ref = createRef<HTMLElement>()
    const { container } = renderWithProviders(<CodeBlock ref={ref} code={code} />)

    expect(ref.current).toBeInstanceOf(HTMLElement)
    expect(ref.current).toBe(slotOf(container, 'code-block'))
  })

  it('calls a ref callback with the root and with null on unmount', () => {
    const ref = vi.fn()
    const { unmount } = renderWithProviders(<CodeBlock ref={ref} code={code} />)

    expect(ref.mock.calls.at(-1)?.[0]).toBeInstanceOf(HTMLElement)

    unmount()

    expect(ref.mock.calls.at(-1)?.[0]).toBeNull()
  })

  it('runs the handlers of the caller on the root', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(<CodeBlock code={code} onClick={onClick} data-testid="root" />)

    await user.click(screen.getByTestId('root'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
