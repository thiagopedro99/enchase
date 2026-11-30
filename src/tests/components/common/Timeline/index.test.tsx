import { renderWithProviders } from '@tests/renderWithProviders.tsx'
import userEvent from '@testing-library/user-event'
import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '@tests/axe.ts'
import { createRef, useState } from 'react'

import { Timeline } from '@components/common/Timeline/index.tsx'

import type { TimelineItem, TimelineTone } from '@components/common/Timeline/types.ts'

const slotsOf = (container: HTMLElement, name: string) => [...container.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]

const slotOf = (container: HTMLElement, name: string) => slotsOf(container, name)[0]

const tones: TimelineTone[] = ['neutral', 'primary', 'success', 'warning', 'error', 'info']

const order: TimelineItem[] = [
  { value: 'placed', title: 'Order placed', time: '9:41', description: 'We received your order.' },
  { value: 'packed', title: 'Packed', time: '11:02' },
  { value: 'shipped', title: 'Shipped', time: '14:20', current: true }
]

describe('Timeline', () => {
  it('is an ordered list with one list item for each item, in order', () => {
    const { container } = renderWithProviders(<Timeline items={order} />)
    const list = slotOf(container, 'timeline')
    const items = within(list).getAllByRole('listitem')

    expect(list.tagName).toBe('OL')
    expect(screen.getByRole('list')).toBe(list)
    expect(items).toHaveLength(3)
    expect(items.map((item) => within(item).getByText(/Order placed|Packed|Shipped/).textContent)).toEqual(['Order placed', 'Packed', 'Shipped'])
  })

  it('draws nothing for an empty list of items', () => {
    const { container } = renderWithProviders(<Timeline items={[]} />)

    expect(slotsOf(container, 'timeline')).toHaveLength(0)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('shows the title, the time and the description of an item', () => {
    const { container } = renderWithProviders(<Timeline items={[order[0]]} />)

    expect(slotOf(container, 'timeline-title')).toHaveTextContent('Order placed')
    expect(slotOf(container, 'timeline-time')).toHaveTextContent('9:41')
    expect(slotOf(container, 'timeline-description')).toHaveTextContent('We received your order.')
  })

  it('accepts nodes in the title, the time, the description and the content', () => {
    renderWithProviders(
      <Timeline
        items={[
          {
            title: <em>Merged</em>,
            time: <time dateTime="2026-11-30">30 Nov</time>,
            description: <a href="/pr/1">Pull request 1</a>,
            content: <button type="button">Revert</button>
          }
        ]}
      />
    )

    expect(screen.getByText('Merged').tagName).toBe('EM')
    expect(screen.getByText('30 Nov').tagName).toBe('TIME')
    expect(screen.getByRole('link', { name: 'Pull request 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Revert' })).toBeInTheDocument()
  })

  it('draws no element for a time, a description or a content that is empty', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'A', time: '', description: null, content: false }, { title: 'B', time: undefined }]} />)

    expect(slotsOf(container, 'timeline-time')).toHaveLength(0)
    expect(slotsOf(container, 'timeline-description')).toHaveLength(0)
    expect(slotsOf(container, 'timeline-content')).toHaveLength(0)
    expect(slotsOf(container, 'timeline-title')).toHaveLength(2)
  })

  it('keeps a zero as content', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'Retries', description: 0, time: 0 }]} />)

    expect(slotOf(container, 'timeline-description')).toHaveTextContent('0')
    expect(slotOf(container, 'timeline-time')).toHaveTextContent('0')
  })

  it('draws the free content in its own region and keeps it reachable', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { container } = renderWithProviders(<Timeline items={[{ title: 'Review requested', content: <button onClick={onClick}>Open review</button> }]} />)

    expect(slotOf(container, 'timeline-content')).toContainElement(screen.getByRole('button', { name: 'Open review' }))

    await user.tab()
    await user.keyboard('{Enter}')

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not put anything of its own in the tab order', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <>
        <Timeline items={order} />
        <button type="button">After</button>
      </>
    )

    await user.tab()

    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('does not create a heading by default', () => {
    const { container } = renderWithProviders(<Timeline items={order} />)

    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(slotsOf(container, 'timeline-title').map((title) => title.tagName)).toEqual(['P', 'P', 'P'])
  })

  it.each(['h2', 'h3', 'h4', 'h5', 'h6'] as const)('draws the titles as <%s> with titleAs', (tag) => {
    renderWithProviders(<Timeline items={order} titleAs={tag} />)

    expect(screen.getAllByRole('heading', { level: Number(tag.slice(1)) })).toHaveLength(3)
  })

  it('draws the titles as <p> with titleAs="p"', () => {
    const { container } = renderWithProviders(<Timeline items={order} titleAs="p" />)

    expect(slotsOf(container, 'timeline-title').every((title) => title.tagName === 'P')).toBe(true)
  })

  it('has the layout stacked and the size md by default', () => {
    renderWithProviders(<Timeline items={order} data-testid="root" />)

    expect(screen.getByTestId('root')).toHaveAttribute('data-layout', 'stacked')
    expect(screen.getByTestId('root')).toHaveAttribute('data-size', 'md')
  })

  it.each(['stacked', 'split'] as const)('takes layout="%s"', (layout) => {
    renderWithProviders(<Timeline items={order} layout={layout} data-testid="root" />)

    expect(screen.getByTestId('root')).toHaveAttribute('data-layout', layout)
  })

  it.each(['sm', 'md'] as const)('takes size="%s"', (size) => {
    renderWithProviders(<Timeline items={order} size={size} data-testid="root" />)

    expect(screen.getByTestId('root')).toHaveAttribute('data-size', size)
  })

  it('names the list with ariaLabel, and has no name without it', () => {
    const { rerender } = renderWithProviders(<Timeline items={order} ariaLabel="Order history" />)

    expect(screen.getByRole('list', { name: 'Order history' })).toBeInTheDocument()

    rerender(<Timeline items={order} />)

    expect(screen.getByRole('list')).not.toHaveAttribute('aria-label')
  })

  it('marks only the current item with aria-current and data-current', () => {
    const { container } = renderWithProviders(<Timeline items={order} />)
    const items = slotsOf(container, 'timeline-item')

    expect(items.map((item) => item.getAttribute('aria-current'))).toEqual([null, null, 'true'])
    expect(items.map((item) => item.hasAttribute('data-current'))).toEqual([false, false, true])
  })

  it('may mark more than one item as current', () => {
    const { container } = renderWithProviders(<Timeline items={order.map((item) => ({ ...item, current: true }))} />)

    expect(slotsOf(container, 'timeline-item').every((item) => item.getAttribute('aria-current') === 'true')).toBe(true)
  })

  it('has the neutral tone by default and takes every tone', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'Default' }, ...tones.map((tone) => ({ title: tone, tone }))]} />)

    expect(slotsOf(container, 'timeline-item').map((item) => item.getAttribute('data-tone'))).toEqual(['neutral', ...tones])
  })

  it('does not say the tone with text: the tone only paints the marker', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'Payment failed', tone: 'error' }]} />)

    expect(slotOf(container, 'timeline-item')).toHaveTextContent(/^Payment failed$/)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('draws a dot marker without an icon, and the icon inside the marker when there is one', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'Dot' }, { title: 'Icon', icon: <svg data-testid="mine" /> }]} />)
    const [dot, withIcon] = slotsOf(container, 'timeline-marker')

    expect(dot).not.toHaveAttribute('data-icon')
    expect(dot).toBeEmptyDOMElement()
    expect(withIcon).toHaveAttribute('data-icon')
    expect(withIcon).toContainElement(screen.getByTestId('mine'))
  })

  it('keeps every marker out of the accessibility tree, even with an icon that has a role', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'Icon', icon: <svg role="img" aria-label="Truck" /> }]} />)

    expect(slotOf(container, 'timeline-marker')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('draws a connector after every item but the last, and hides it from assistive technology', () => {
    const { container } = renderWithProviders(<Timeline items={order} />)
    const items = slotsOf(container, 'timeline-item')

    expect(slotsOf(container, 'timeline-connector')).toHaveLength(2)
    expect(items.map((item) => item.querySelector('[data-slot="timeline-connector"]') !== null)).toEqual([true, true, false])

    for (const connector of slotsOf(container, 'timeline-connector')) expect(connector).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws no connector for a single item', () => {
    const { container } = renderWithProviders(<Timeline items={[order[0]]} />)

    expect(slotsOf(container, 'timeline-connector')).toHaveLength(0)
  })

  it('draws the parts of an item in the order marker, connector, title, time, description, content', () => {
    const { container } = renderWithProviders(
      <Timeline items={[{ title: 'A', time: 't', description: 'd', content: 'c' }, { title: 'B' }]} />
    )
    const [first] = slotsOf(container, 'timeline-item')

    expect([...first.children].map((child) => child.getAttribute('data-slot'))).toEqual(['timeline-marker', 'timeline-connector', 'timeline-title', 'timeline-time', 'timeline-description', 'timeline-content'])
  })

  it('keeps the items stable when they have a value and the list changes', async () => {
    const Growing = () => {
      const [items, setItems] = useState(order)

      return (
        <>
          <button type="button" onClick={() => setItems([{ value: 'new', title: 'New' }, ...order])}>
            Add
          </button>
          <Timeline items={items} />
        </>
      )
    }
    const user = userEvent.setup()
    const { container } = renderWithProviders(<Growing />)
    const packed = slotsOf(container, 'timeline-item')[1]

    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(slotsOf(container, 'timeline-item')[2]).toBe(packed)
  })

  it('accepts items without a value, keyed by position', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'One' }, { title: 'Two' }]} />)

    expect(slotsOf(container, 'timeline-item')).toHaveLength(2)
  })

  it('does not pass its own props to the page as attributes', () => {
    renderWithProviders(<Timeline items={order} layout="split" size="sm" titleAs="h3" ariaLabel="Orders" data-testid="root" />)
    const root = screen.getByTestId('root')

    for (const name of ['items', 'layout', 'size', 'titleas', 'titleAs', 'arialabel', 'ariaLabel']) expect(root, name).not.toHaveAttribute(name)
  })

  it('has no axe violations with every part, in every layout, size and tone', async () => {
    const { container } = renderWithProviders(
      <main>
        {(['stacked', 'split'] as const).flatMap((layout) =>
          (['sm', 'md'] as const).map((size) => (
            <Timeline
              key={`${layout}-${size}`}
              ariaLabel={`${layout} ${size}`}
              layout={layout}
              size={size}
              items={tones.map((tone, index) => ({
                title: `Event ${tone}`,
                tone,
                time: '9:41',
                description: 'Description',
                icon: index % 2 === 0 ? <svg width="12" height="12" /> : undefined,
                current: index === 2,
                content: <a href="/details">Details</a>
              }))}
            />
          ))
        )}
      </main>
    )

    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations with headings, without a name and with a single item', async () => {
    const { container } = renderWithProviders(
      <main>
        <h1>Activity</h1>
        <Timeline titleAs="h2" items={order} />
        <Timeline items={[{ title: 'Only one' }]} />
      </main>
    )

    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Timeline contract', () => {
  it('marks the root and every part with a data-slot', () => {
    const { container } = renderWithProviders(<Timeline items={[{ title: 'A', time: 't', description: 'd', content: 'c' }, { title: 'B' }]} />)

    for (const part of ['timeline', 'timeline-item', 'timeline-marker', 'timeline-connector', 'timeline-time', 'timeline-title', 'timeline-description', 'timeline-content']) {
      expect(slotOf(container, part), part).toBeInTheDocument()
    }
  })

  it('keeps the caller className last and lets the caller style win', () => {
    renderWithProviders(<Timeline items={order} className="mine" style={{ color: 'red' }} data-testid="root" />)
    const root = screen.getByTestId('root')

    expect(root.className.split(' ').at(-1)).toBe('mine')
    expect(root.style.color).toBe('red')
  })

  it('keeps the data-slot of the library and passes the other attributes to the root', () => {
    renderWithProviders(<Timeline items={order} data-slot="mine" id="history" aria-describedby="note" />)
    const root = document.getElementById('history') as HTMLElement

    expect(root).toHaveAttribute('data-slot', 'timeline')
    expect(root).toHaveAttribute('aria-describedby', 'note')
  })

  it('lets the caller name the list with aria-label as well', () => {
    renderWithProviders(<Timeline items={order} aria-label="Account activity" />)

    expect(screen.getByRole('list', { name: 'Account activity' })).toBeInTheDocument()
  })

  it('gives the ref the root ol', () => {
    const ref = createRef<HTMLOListElement>()
    const { container } = renderWithProviders(<Timeline ref={ref} items={order} />)

    expect(ref.current).toBeInstanceOf(HTMLOListElement)
    expect(ref.current).toBe(slotOf(container, 'timeline'))
  })

  it('calls a ref callback with the root and with null on unmount', () => {
    const ref = vi.fn()
    const { unmount } = renderWithProviders(<Timeline ref={ref} items={order} />)

    expect(ref.mock.calls.at(-1)?.[0]).toBeInstanceOf(HTMLOListElement)

    unmount()

    expect(ref.mock.calls.at(-1)?.[0]).toBeNull()
  })

  it('runs the handlers of the caller on the root', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    renderWithProviders(<Timeline items={order} onClick={onClick} data-testid="root" />)

    await user.click(screen.getByText('Packed'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
