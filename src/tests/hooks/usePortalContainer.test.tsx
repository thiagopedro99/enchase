import { afterEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { useCallback, useRef } from 'react'

import { usePortalContainer } from '@hooks/usePortalContainer.ts'

import type { PortalContainer } from '@utils/portalContainer.ts'

const hosts: HTMLElement[] = []

const host = () => {
  const element = document.createElement('div')

  document.body.append(element)
  hosts.push(element)

  return element
}

afterEach(() => {
  hosts.splice(0).forEach((element) => element.remove())
})

const Probe = ({ container }: { container: PortalContainer | undefined }) => {
  const target = usePortalContainer(container)

  return <output>{target === null ? 'none' : target === document.body ? 'body' : (target.id ?? 'element')}</output>
}

const Parent = ({ calls }: { calls: { count: number } }) => {
  const ref = useRef<HTMLDivElement>(null)
  const find = useCallback(() => {
    calls.count += 1

    return ref.current
  }, [calls])

  return (
    <div ref={ref} id="parent">
      <Probe container={find} />
    </div>
  )
}

describe('usePortalContainer', () => {
  it('resolves to the body without a container, to null and to a function that returns null once the page has settled', () => {
    const { rerender } = render(<Probe container={undefined} />)

    expect(screen.getByRole('status')).toHaveTextContent('body')
    rerender(<Probe container={null} />)
    expect(screen.getByRole('status')).toHaveTextContent('body')
    rerender(<Probe container={() => null} />)
    expect(screen.getByRole('status')).toHaveTextContent('body')
  })

  it('resolves to the element it is given and to the one a function returns', () => {
    const first = host()
    const second = host()

    first.id = 'first'
    second.id = 'second'
    const { rerender } = render(<Probe container={first} />)

    expect(screen.getByRole('status')).toHaveTextContent('first')
    rerender(<Probe container={() => second} />)
    expect(screen.getByRole('status')).toHaveTextContent('second')
  })

  it('waits for a function that returns the ancestor that is only attached after the first commit, instead of falling back to the body', () => {
    const calls = { count: 0 }

    render(<Parent calls={calls} />)

    expect(screen.getByRole('status')).toHaveTextContent('parent')
    expect(calls.count).toBeGreaterThan(0)
  })
})
