import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from '@tests/axe.ts'

import { TimelineEntry } from '@components/common/Timeline/subcomponentes/TimelineEntry/index.tsx'

import type { TimelineItem } from '@components/common/Timeline/types.ts'

const renderEntry = (item: TimelineItem, last = false, titleAs: 'p' | 'h3' = 'p') =>
  renderWithProviders(
    <ol>
      <TimelineEntry item={item} titleAs={titleAs} last={last} />
    </ol>
  )

describe('TimelineEntry', () => {
  it('is a list item with the tone and the current mark', () => {
    const { container, rerender } = renderEntry({ title: 'Shipped', tone: 'success', current: true })
    const entry = container.querySelector('li') as HTMLElement

    expect(entry).toHaveAttribute('data-slot', 'timeline-item')
    expect(entry).toHaveAttribute('data-tone', 'success')
    expect(entry).toHaveAttribute('data-current', '')
    expect(entry).toHaveAttribute('aria-current', 'true')

    rerender(
      <ol>
        <TimelineEntry item={{ title: 'Shipped' }} titleAs="p" last={false} />
      </ol>
    )

    expect(container.querySelector('li')).toHaveAttribute('data-tone', 'neutral')
    expect(container.querySelector('li')).not.toHaveAttribute('data-current')
    expect(container.querySelector('li')).not.toHaveAttribute('aria-current')
  })

  it('treats current={false} like an omitted current', () => {
    const { container } = renderEntry({ title: 'Packed', current: false })

    expect(container.querySelector('li')).not.toHaveAttribute('aria-current')
  })

  it('draws the title with the tag it is given', () => {
    renderEntry({ title: 'Packed' }, false, 'h3')

    expect(screen.getByRole('heading', { name: 'Packed', level: 3 })).toBeInTheDocument()
  })

  it('leaves the connector out of the last item', () => {
    const { container, rerender } = renderEntry({ title: 'Packed' }, false)

    expect(container.querySelector('[data-slot="timeline-connector"]')).toBeInTheDocument()

    rerender(
      <ol>
        <TimelineEntry item={{ title: 'Packed' }} titleAs="p" last />
      </ol>
    )

    expect(container.querySelector('[data-slot="timeline-connector"]')).not.toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = renderEntry({ title: 'Packed', time: '11:02', description: 'In the warehouse', icon: <svg width="12" height="12" />, tone: 'info', current: true, content: <p>More</p> })

    expect(await axe(container)).toHaveNoViolations()
  })
})
