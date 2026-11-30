import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'

import { CodeBlockHeader } from '@components/common/CodeBlock/subcomponentes/CodeBlockHeader/index.tsx'

import type { CodeBlockHeaderProps } from '@components/common/CodeBlock/subcomponentes/CodeBlockHeader/types.ts'

const base: CodeBlockHeaderProps = { labelId: 'name', copy: true, status: 'idle', copyLabel: 'Copiar código', onCopy: vi.fn() }

const renderHeader = (props: Partial<CodeBlockHeaderProps>) =>
  renderWithProviders(
    <figure>
      <CodeBlockHeader {...base} {...props} />
    </figure>
  )

describe('CodeBlockHeader', () => {
  it('is a figcaption with the label, the language and the button', () => {
    const { container } = renderHeader({ label: 'total.ts', language: 'TypeScript' })
    const header = container.querySelector('figcaption') as HTMLElement

    expect(header).toHaveAttribute('data-slot', 'code-block-header')
    expect(header).toHaveAttribute('data-copy')
    expect(screen.getByText('total.ts')).toHaveAttribute('id', 'name')
    expect(screen.getByText('TypeScript')).toHaveAttribute('data-slot', 'code-block-language')
    expect(screen.getByRole('button', { name: 'Copiar código' })).toBeInTheDocument()
  })

  it('leaves out each part that has nothing to show', () => {
    const { container } = renderHeader({ copy: false, language: 'ts' })

    expect(container.querySelector('[data-slot="code-block-label"]')).not.toBeInTheDocument()
    expect(container.querySelector('[data-slot="code-block-copy"]')).not.toBeInTheDocument()
    expect(container.querySelector('figcaption')).not.toHaveAttribute('data-copy')
    expect(screen.getByText('ts')).toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = renderHeader({ label: 'total.ts', language: 'ts' })

    expect(await axe(container)).toHaveNoViolations()
  })
})
