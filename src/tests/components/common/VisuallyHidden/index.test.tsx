import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createRef } from 'react'

import { VisuallyHidden } from '@components/common/VisuallyHidden/index.tsx'
import { axe } from '@tests/axe.ts'

describe('VisuallyHidden', () => {
  it('keeps the text in the accessibility tree with a slot', () => {
    render(<VisuallyHidden>Só para leitores de tela</VisuallyHidden>)

    expect(screen.getByText('Só para leitores de tela')).toHaveAttribute('data-slot', 'visually-hidden')
  })

  it('keeps the caller className and attributes', () => {
    render(<VisuallyHidden className="mine" id="x">Texto</VisuallyHidden>)

    expect(screen.getByText('Texto').className.split(' ').at(-1)).toBe('mine')
    expect(screen.getByText('Texto')).toHaveAttribute('id', 'x')
  })

  it('has no axe violations', async () => {
    const { container } = render(<VisuallyHidden>Texto</VisuallyHidden>)

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('VisuallyHidden ref', () => {
  it('gives the ref the root element and clears it on unmount', () => {
    const ref = createRef<HTMLSpanElement>()
    const { unmount } = render(<VisuallyHidden ref={ref}>Only for screen readers</VisuallyHidden>)

    expect(ref.current).toBe(document.querySelector('[data-slot="visually-hidden"]'))
    expect(ref.current).toBeInstanceOf(HTMLSpanElement)

    unmount()

    expect(ref.current).toBeNull()
  })
})

describe('VisuallyHidden as', () => {
  it('renders a span when there is no as', () => {
    render(<VisuallyHidden>Texto</VisuallyHidden>)

    expect(screen.getByText('Texto').tagName).toBe('SPAN')
  })

  it('renders a span for as="span", the same as without it', () => {
    const { container: plain } = render(<VisuallyHidden id="x">Texto</VisuallyHidden>)
    const { container: named } = render(
      <VisuallyHidden as="span" id="x">
        Texto
      </VisuallyHidden>
    )

    expect(named.innerHTML).toBe(plain.innerHTML)
  })

  it('renders a div for as="div" with the same class and slot as the span', () => {
    const { container } = render(
      <>
        <VisuallyHidden>Span</VisuallyHidden>
        <VisuallyHidden as="div">Div</VisuallyHidden>
      </>
    )
    const span = screen.getByText('Span')
    const div = screen.getByText('Div')

    expect(div.tagName).toBe('DIV')
    expect(div.className).toBe(span.className)
    expect(div).toHaveAttribute('data-slot', 'visually-hidden')
    expect(container.querySelectorAll('[data-slot="visually-hidden"]')).toHaveLength(2)
  })

  it('holds a table inside the div', () => {
    render(
      <VisuallyHidden as="div">
        <table>
          <caption>Visits</caption>
          <tbody>
            <tr>
              <td>120</td>
            </tr>
          </tbody>
        </table>
      </VisuallyHidden>
    )

    expect(screen.getByRole('table', { name: 'Visits' }).parentElement).toHaveAttribute('data-slot', 'visually-hidden')
    expect(screen.getByRole('cell', { name: '120' })).toBeInTheDocument()
  })

  it.each([undefined, 'span', 'div'] as const)('passes the className, the style and the attributes to the element with as=%s', (as) => {
    render(
      <VisuallyHidden as={as} className="mine" style={{ color: 'red' }} id="status" role="status" aria-live="polite" data-extra="1">
        Texto
      </VisuallyHidden>
    )
    const element = screen.getByRole('status')

    expect(element).toHaveTextContent('Texto')
    expect(element.className.split(' ').at(-1)).toBe('mine')
    expect(element.className.split(' ').length).toBeGreaterThan(1)
    expect(element).toHaveStyle({ color: 'rgb(255, 0, 0)' })
    expect(element).toHaveAttribute('id', 'status')
    expect(element).toHaveAttribute('aria-live', 'polite')
    expect(element).toHaveAttribute('data-extra', '1')
    expect(element).toHaveAttribute('data-slot', 'visually-hidden')
  })

  it.each([
    ['span', HTMLSpanElement],
    ['div', HTMLDivElement]
  ] as const)('gives the ref of as=%s its element and clears it on unmount', (as, constructor) => {
    const ref = createRef<HTMLElement>()
    const { unmount } = render(
      <VisuallyHidden as={as} ref={ref}>
        Texto
      </VisuallyHidden>
    )

    expect(ref.current).toBe(document.querySelector('[data-slot="visually-hidden"]'))
    expect(ref.current).toBeInstanceOf(constructor)

    unmount()

    expect(ref.current).toBeNull()
  })

  it('calls a callback ref with the element and then with null', () => {
    const calls: Array<HTMLElement | null> = []
    const { unmount } = render(
      <VisuallyHidden as="div" ref={(element) => void calls.push(element)}>
        Texto
      </VisuallyHidden>
    )

    expect(calls).toEqual([document.querySelector('div[data-slot="visually-hidden"]')])

    unmount()

    expect(calls.at(-1)).toBeNull()
  })

  it('has no axe violations with a table inside the div', async () => {
    const { container } = render(
      <VisuallyHidden as="div">
        <table>
          <caption>Visits</caption>
          <thead>
            <tr>
              <th>Month</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>120</td>
            </tr>
          </tbody>
        </table>
      </VisuallyHidden>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
