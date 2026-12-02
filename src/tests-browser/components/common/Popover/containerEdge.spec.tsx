import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { Popover } from '@components/common/Popover/index.tsx'
import { Button } from '@components/common/Button/index.tsx'
import { renderInBrowser } from '../../../support/harness.tsx'
import { frames } from '../../../support/settle.ts'
import { part } from '../../../support/hookProbes.ts'

const text = 'A text that is long enough to need more room than what is left to the right of the trigger inside a narrow container at the edge of the window'

const Beside = ({ inside }: { inside: boolean }) => {
  const [host, setHost] = useState<HTMLDivElement | null>(null)

  return (
    <div ref={setHost} style={{ position: 'absolute', top: 40, left: 1180, width: 80 }}>
      <Popover open content={<p>{text}</p>} container={inside ? host : undefined}>
        <Button>Open</Button>
      </Popover>
    </div>
  )
}

const errors: string[] = []

const record = (event: ErrorEvent) => errors.push(event.message)

beforeEach(() => {
  errors.length = 0
  window.addEventListener('error', record)
})

afterEach(() => {
  window.removeEventListener('error', record)
})

const widthOpened = async (inside: boolean) => {
  const view = renderInBrowser(<Beside inside={inside} />)

  await expect.poll(() => part('popover-content')?.dataset.placement ?? '').not.toBe('')
  await frames(8)
  const box = part('popover-content').getBoundingClientRect()

  view.unmount()

  return { width: box.width, right: box.right }
}

describe('a Popover whose content is wider than the room that is left to the right of its trigger', () => {
  it('gives the content the width it has on the body when the container sits near the right edge, without looping the observers', async () => {
    const onBody = await widthOpened(false)
    const inside = await widthOpened(true)

    expect(Math.abs(inside.width - onBody.width)).toBeLessThanOrEqual(1)
    expect(inside.right).toBeLessThanOrEqual(window.innerWidth)
    expect(errors.filter((message) => message.includes('ResizeObserver'))).toEqual([])
  })
})
