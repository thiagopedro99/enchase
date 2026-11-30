import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from '@tests/axe.ts'

import { DetailRow } from '@components/common/Table/subcomponentes/DetailRow/index.tsx'

import type { ReactElement } from 'react'

const inTable = (row: ReactElement) => (
  <table>
    <tbody>{row}</tbody>
  </table>
)

describe('DetailRow', () => {
  it('is a row with one cell that spans the columns it is given, around a content box', () => {
    renderWithProviders(inTable(<DetailRow colSpan={4}>Entrega</DetailRow>))
    const row = screen.getByRole('row')

    expect(within(row).getAllByRole('cell')).toHaveLength(1)
    expect(within(row).getByRole('cell')).toHaveAttribute('colspan', '4')
    expect(within(row).getByText('Entrega')).toHaveAttribute('data-slot', 'table-detail-content')
    expect(row).toHaveAttribute('data-slot', 'table-detail')
    expect(within(row).getByRole('cell')).toHaveAttribute('data-slot', 'table-detail-cell')
  })

  it('merges the id, the class and the style of the caller on the row, and keeps its own slot', () => {
    renderWithProviders(inTable(<DetailRow colSpan={2} id="detail-1" className="mine" style={{ margin: '1px' }} data-slot="other" />))
    const row = screen.getByRole('row')

    expect(row).toHaveAttribute('id', 'detail-1')
    expect(row.className.split(' ').at(-1)).toBe('mine')
    expect(row.style.margin).toBe('1px')
    expect(row).toHaveAttribute('data-slot', 'table-detail')
  })

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(
      <table>
        <caption>Pedidos</caption>
        <thead>
          <tr>
            <th scope="col">Pedido</th>
          </tr>
        </thead>
        <tbody>
          <DetailRow colSpan={1}>Entrega</DetailRow>
        </tbody>
      </table>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})
