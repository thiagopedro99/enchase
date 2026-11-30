import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { describe, expect, it } from 'vitest'
import { axe } from '@tests/axe.ts'

import { CodeLines } from '@components/common/CodeBlock/subcomponentes/CodeLines/index.tsx'

describe('CodeLines', () => {
  it('draws a block for each line, with its number first and hidden from assistive technology', () => {
    const { container } = renderWithProviders(
      <code>
        <CodeLines lines={[['one'], [], ['three ', <b key="b">bold</b>]]} />
      </code>
    )
    const lines = [...(container.querySelector('code') as HTMLElement).children]

    expect(lines).toHaveLength(3)
    expect(lines.map((line) => line.textContent)).toEqual(['1one', '2', '3three bold'])

    for (const line of lines) {
      const number = line.firstElementChild as HTMLElement

      expect(number).toHaveAttribute('data-slot', 'code-block-line-number')
      expect(number).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(
      <pre>
        <code>
          <CodeLines lines={[['a'], ['b']]} />
        </code>
      </pre>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
