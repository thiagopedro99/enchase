import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'
import { createRef } from 'react'

import { Button } from '@components/common/Button/index.tsx'
import { EmptyState } from '@components/common/EmptyState/index.tsx'

const slotOf = (container: HTMLElement, name: string) => container.querySelector(`[data-slot="${name}"]`)

const sizes = ['sm', 'md', 'lg'] as const

const titleTags = ['h2', 'h3', 'h4', 'h5', 'h6'] as const

describe('EmptyState', () => {
  it('shows the title and nothing else when it is the only prop', () => {
    const { container } = renderWithProviders(<EmptyState title="Nenhum cartão" />)

    expect(screen.getByText('Nenhum cartão')).toBeInTheDocument()
    expect(slotOf(container, 'empty-state-icon')).not.toBeInTheDocument()
    expect(slotOf(container, 'empty-state-description')).not.toBeInTheDocument()
    expect(slotOf(container, 'empty-state-actions')).not.toBeInTheDocument()
  })

  it('shows the description under the title', () => {
    const { container } = renderWithProviders(<EmptyState title="Nenhum resultado" description="Tente outra palavra." />)
    const root = slotOf(container, 'empty-state') as HTMLElement

    expect(slotOf(container, 'empty-state-description')).toHaveTextContent('Tente outra palavra.')
    expect(root).toHaveTextContent('Nenhum resultadoTente outra palavra.')
  })

  it('accepts nodes in the title and in the description', () => {
    renderWithProviders(<EmptyState title={<em>Vazio</em>} description={<a href="/ajuda">Ver a ajuda</a>} />)

    expect(screen.getByText('Vazio').tagName).toBe('EM')
    expect(screen.getByRole('link', { name: 'Ver a ajuda' })).toBeInTheDocument()
  })

  it('draws the icon in a decorative wrapper', () => {
    const { container } = renderWithProviders(<EmptyState title="Nenhum cartão" icon={<svg data-testid="mine" />} />)
    const wrapper = slotOf(container, 'empty-state-icon')

    expect(wrapper).toHaveAttribute('aria-hidden', 'true')
    expect(wrapper).toContainElement(screen.getByTestId('mine'))
  })

  it('keeps the icon out of the accessibility tree', () => {
    renderWithProviders(<EmptyState title="Nenhum cartão" icon={<svg role="img" aria-label="Pasta vazia" />} />)

    expect(screen.getByLabelText('Pasta vazia', { selector: 'svg' })).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('shows the actions in their own region and keeps them reachable', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { container } = renderWithProviders(
      <EmptyState
        title="Nenhum cartão"
        actions={
          <>
            <Button onClick={onClick}>Criar cartão</Button>
            <a href="/ajuda">Saiba mais</a>
          </>
        }
      />
    )

    expect(slotOf(container, 'empty-state-actions')).toContainElement(screen.getByRole('button', { name: 'Criar cartão' }))

    await user.tab()

    expect(screen.getByRole('button', { name: 'Criar cartão' })).toHaveFocus()

    await user.keyboard('{Enter}')

    expect(onClick).toHaveBeenCalledTimes(1)

    await user.tab()

    expect(screen.getByRole('link', { name: 'Saiba mais' })).toHaveFocus()
  })

  it.each([undefined, null, false, ''] as const)('draws no element for an empty description, icon or actions (%s)', (empty) => {
    const { container } = renderWithProviders(<EmptyState title="Nenhum cartão" description={empty} icon={empty} actions={empty} />)

    expect(slotOf(container, 'empty-state-icon')).not.toBeInTheDocument()
    expect(slotOf(container, 'empty-state-description')).not.toBeInTheDocument()
    expect(slotOf(container, 'empty-state-actions')).not.toBeInTheDocument()
    expect(slotOf(container, 'empty-state-title')).toBeInTheDocument()
  })

  it('keeps a zero as content', () => {
    const { container } = renderWithProviders(<EmptyState title="Total" description={0} />)

    expect(slotOf(container, 'empty-state-description')).toHaveTextContent('0')
  })

  it('does not create a heading by default', () => {
    const { container } = renderWithProviders(<EmptyState title="Nenhum cartão" />)

    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(slotOf(container, 'empty-state-title')?.tagName).toBe('P')
  })

  it.each(titleTags)('draws the title as <%s> with titleAs', (tag) => {
    renderWithProviders(<EmptyState title="Nenhum cartão" titleAs={tag} />)

    expect(screen.getByRole('heading', { name: 'Nenhum cartão', level: Number(tag.slice(1)) })).toBeInTheDocument()
  })

  it('draws the title as <p> with titleAs="p"', () => {
    const { container } = renderWithProviders(<EmptyState title="Nenhum cartão" titleAs="p" />)

    expect(slotOf(container, 'empty-state-title')?.tagName).toBe('P')
  })

  it('has the size md and the alignment center by default', () => {
    renderWithProviders(<EmptyState title="Nenhum cartão" data-testid="root" />)

    expect(screen.getByTestId('root')).toHaveAttribute('data-size', 'md')
    expect(screen.getByTestId('root')).toHaveAttribute('data-align', 'center')
  })

  it.each(sizes)('takes size="%s"', (size) => {
    renderWithProviders(<EmptyState title="Nenhum cartão" size={size} data-testid="root" />)

    expect(screen.getByTestId('root')).toHaveAttribute('data-size', size)
  })

  it.each(['center', 'start'] as const)('takes align="%s"', (align) => {
    renderWithProviders(<EmptyState title="Nenhum cartão" align={align} data-testid="root" />)

    expect(screen.getByTestId('root')).toHaveAttribute('data-align', align)
  })

  it('does not pass its own props to the page as attributes', () => {
    renderWithProviders(<EmptyState title="Nenhum cartão" description="Texto" icon={<span />} actions={<span />} size="lg" align="start" titleAs="h2" data-testid="root" />)
    const root = screen.getByTestId('root')

    for (const name of ['title', 'description', 'icon', 'actions', 'size', 'align', 'titleas', 'titleAs']) expect(root, name).not.toHaveAttribute(name)
  })

  it('has no role by default', () => {
    renderWithProviders(<EmptyState title="Nenhum cartão" data-testid="root" />)

    expect(screen.getByTestId('root')).not.toHaveAttribute('role')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('passes the role of the caller to the root', () => {
    renderWithProviders(<EmptyState role="status" title="Nenhum resultado" description="Tente outra palavra." />)

    expect(screen.getByRole('status')).toHaveTextContent('Nenhum resultadoTente outra palavra.')
  })

  it('has no axe violations in every size and alignment, with every part', async () => {
    const { container } = renderWithProviders(
      <div>
        {sizes.map((size) => (
          <EmptyState key={size} size={size} align={size === 'md' ? 'start' : 'center'} icon={<svg width="24" height="24" />} title={`Título ${size}`} description={`Descrição ${size}`} actions={<Button>Ação {size}</Button>} />
        ))}
      </div>
    )

    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations with a heading, a status role and only a title', async () => {
    const { container } = renderWithProviders(
      <main>
        <h1>Cartões</h1>
        <EmptyState titleAs="h2" title="Nenhum cartão" />
        <EmptyState role="status" title="Nenhum resultado" />
      </main>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('EmptyState contract', () => {
  it('marks the root and every part with a data-slot', () => {
    const { container } = renderWithProviders(<EmptyState icon={<span />} title="Nenhum cartão" description="Texto" actions={<Button>Criar</Button>} />)

    for (const part of ['empty-state', 'empty-state-icon', 'empty-state-title', 'empty-state-description', 'empty-state-actions']) {
      expect(slotOf(container, part), part).toBeInTheDocument()
    }
  })

  it('draws the parts in the order icon, title, description, actions', () => {
    const { container } = renderWithProviders(<EmptyState icon={<span />} title="Nenhum cartão" description="Texto" actions={<Button>Criar</Button>} />)
    const root = slotOf(container, 'empty-state') as HTMLElement

    expect([...root.children].map((child) => child.getAttribute('data-slot'))).toEqual(['empty-state-icon', 'empty-state-title', 'empty-state-description', 'empty-state-actions'])
  })

  it('keeps the caller className last and lets the caller style win', () => {
    renderWithProviders(<EmptyState className="mine" style={{ color: 'red' }} title="Nenhum cartão" data-testid="root" />)
    const root = screen.getByTestId('root')

    expect(root.className.split(' ').at(-1)).toBe('mine')
    expect(root.style.color).toBe('red')
  })

  it('keeps the data-slot of the library and passes the other attributes to the root', () => {
    renderWithProviders(<EmptyState data-slot="mine" id="vazio" aria-label="Sem cartões" title="Nenhum cartão" />)
    const root = document.getElementById('vazio') as HTMLElement

    expect(root).toHaveAttribute('data-slot', 'empty-state')
    expect(root).toHaveAttribute('aria-label', 'Sem cartões')
  })

  it('gives the ref the root div', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = renderWithProviders(<EmptyState ref={ref} title="Nenhum cartão" />)

    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(ref.current).toBe(slotOf(container, 'empty-state'))
  })

  it('calls a ref callback with the root and with null on unmount', () => {
    const ref = vi.fn()
    const { unmount } = renderWithProviders(<EmptyState ref={ref} title="Nenhum cartão" />)

    expect(ref.mock.calls.at(-1)?.[0]).toBeInstanceOf(HTMLDivElement)

    unmount()

    expect(ref.mock.calls.at(-1)?.[0]).toBeNull()
  })

  it('runs the handlers of the caller on the root', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(<EmptyState onClick={onClick} title="Nenhum cartão" data-testid="root" />)

    await user.click(screen.getByTestId('root'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
