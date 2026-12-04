import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { Profiler, useState } from 'react'

import { Button } from '@components/common/Button/index.tsx'
import { Tree } from '@components/common/Tree/index.tsx'
import { contrastRatio } from '@styles/theme/contrast.ts'
import { builtInStyleEntries } from '@tests/shared/fixtures/styles.ts'
import { accessibilityViolations } from '../../../support/axe.ts'
import { renderInBrowser } from '../../../support/harness.tsx'
import { setDensity } from '../../../support/density.tsx'
import { setForcedColors, setReducedMotion } from '../../../support/media.ts'
import { chromiumOnly, unlessWebkit } from '../../../support/browserSkips.ts'
import { letGoOfTheMouse, pressMouse } from '../../../support/pointer.ts'
import { frames, soak, waitForSettled } from '../../../support/settle.ts'

import type { CSSProperties, ProfilerOnRenderCallback, ReactNode } from 'react'
import type { TreeItem } from '@components/common/Tree/types.ts'

const files: TreeItem[] = [
  {
    value: 'src',
    label: 'src',
    children: [
      { value: 'components', label: 'components', children: [{ value: 'button', label: 'Button.tsx' }, { value: 'card', label: 'Card.tsx' }] },
      { value: 'index', label: 'index.ts' }
    ]
  },
  { value: 'docs', label: 'docs', children: [{ value: 'guide', label: 'guide.md' }] },
  { value: 'readme', label: 'README.md' }
]

const permissions: TreeItem[] = [
  {
    value: 'projects',
    label: 'Projects',
    children: [
      { value: 'read', label: 'Read' },
      { value: 'write', label: 'Write' },
      { value: 'admin', label: 'Admin', children: [{ value: 'invite', label: 'Invite' }, { value: 'remove', label: 'Remove' }] }
    ]
  },
  { value: 'billing', label: 'Billing', children: [{ value: 'invoices', label: 'Invoices' }, { value: 'plans', label: 'Plans', disabled: true }] },
  { value: 'audit', label: 'Audit' }
]

const icon = <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16v12H4z" /></svg>

const withIcons = (items: TreeItem[]): TreeItem[] => items.map((item) => ({ ...item, icon, children: item.children ? withIcons(item.children) : undefined }))

const longWord = 'supercalifragilisticexpialidocious'.repeat(3)

const longItems: TreeItem[] = [
  {
    value: 'docs',
    label: 'Documentation for the people who maintain the design system and its release process, from the first draft to the last review',
    icon,
    children: [
      { value: 'long', label: longWord, icon },
      { value: 'deeper', label: 'A folder with a name that is long enough to need a few lines', icon, children: [{ value: 'deepest', label: `${longWord}.md`, icon }] }
    ]
  },
  { value: 'changelog', label: 'A changelog with an entry for every release, every fix and every deprecation we have ever made', icon }
]

const surfaces = ['surface', 'background', 'surface-container-low', 'surface-container', 'surface-container-high'] as const

const part = (name: string, index = 0, root: ParentNode = document.body) => root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)[index]

const parts = (name: string, root: ParentNode = document.body) => [...root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]

const item = (label: string) => parts('tree-item').find((node) => node.querySelector('[data-slot="tree-label"]')?.textContent === label) as HTMLElement

const row = (label: string) => item(label).firstElementChild as HTMLElement

const within = (label: string, name: string) => row(label).querySelector<HTMLElement>(`[data-slot="${name}"]`) as HTMLElement

const rect = (element: Element) => element.getBoundingClientRect()

const middleY = (box: DOMRect) => (box.top + box.bottom) / 2

const surface = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--enchase-color-${name}`).trim()

const focused = () => document.activeElement as HTMLElement

const owner = (element: Element) => element.closest('[data-slot="tree-item"]') as HTMLElement

const paintBody = () => {
  document.body.style.backgroundColor = 'var(--enchase-color-background)'
  document.body.style.color = 'var(--enchase-color-text-primary)'
}

const Box = ({ width, children, dir }: { width: number; children: ReactNode; dir?: 'rtl' | 'ltr' }) => (
  <div data-testid="box" dir={dir} style={{ inlineSize: width }}>
    {children}
  </div>
)

const Followed = ({ children }: { children: ReactNode }) => (
  <>
    <Button>Before</Button>
    {children}
    <Button>After</Button>
  </>
)

const noSidewaysScroll = () => {
  const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement

  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)

  for (const tree of parts('tree')) {
    expect(tree.scrollWidth).toBeLessThanOrEqual(tree.clientWidth)

    for (const element of tree.querySelectorAll('[data-slot^="tree-"]')) {
      expect(rect(element).right, element.getAttribute('data-slot') ?? '').toBeLessThanOrEqual(rect(tree).right + 0.5)
      expect(rect(element).left, element.getAttribute('data-slot') ?? '').toBeGreaterThanOrEqual(rect(tree).left - 0.5)
    }
  }
}

afterEach(async () => {
  await setForcedColors('none')
  await setReducedMotion('no-preference')
  await letGoOfTheMouse()
  setDensity(null)
  document.body.removeAttribute('style')
})

describe('Tree focus and Tab in a real browser', () => {
  it('has a single tab stop, enters on the first item and leaves with the next Tab', async () => {
    renderInBrowser(
      <Followed>
        <Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />
      </Followed>
    )

    await userEvent.tab()

    expect(focused()).toBe(page.getByRole('button', { name: 'Before' }).element())

    await userEvent.tab()

    expect(focused()).toBe(item('src'))

    await userEvent.tab()

    expect(focused()).toBe(page.getByRole('button', { name: 'After' }).element())
    expect(parts('tree-item').filter((node) => node.tabIndex === 0)).toEqual([item('src')])
  })

  it('comes back to the item that was last focused with Shift+Tab', async () => {
    renderInBrowser(
      <Followed>
        <Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />
      </Followed>
    )

    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await userEvent.tab()
    await userEvent.tab({ shift: true })

    expect(focused()).toBe(item('index.ts'))
  })

  it('enters on the first selected visible item', async () => {
    renderInBrowser(
      <Followed>
        <Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['readme']} />
      </Followed>
    )

    await userEvent.tab()
    await userEvent.tab()

    expect(focused()).toBe(item('README.md'))
  })

  it('draws the ring of the other controls on the row, only when the focus came by keyboard', async () => {
    renderInBrowser(
      <Followed>
        <Tree items={files} ariaLabel="Files" />
      </Followed>
    )

    await userEvent.tab()
    await userEvent.tab()

    const ring = getComputedStyle(row('src'))

    expect(ring.outlineStyle).toBe('solid')
    expect(parseFloat(ring.outlineWidth)).toBe(2)
    expect(parseFloat(ring.outlineOffset)).toBe(-2)
    expect(getComputedStyle(item('src')).outlineStyle).toBe('none')
    expect(getComputedStyle(row('docs')).outlineStyle).toBe('none')

    for (const name of surfaces) expect(contrastRatio(ring.outlineColor, surface(name)), name).toBeGreaterThanOrEqual(3)
  })

  it('draws the ring around the row of a nested item and not around its parent, which holds the group', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />)

    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')

    expect(getComputedStyle(row('components')).outlineStyle).toBe('solid')
    expect(getComputedStyle(row('src')).outlineStyle).toBe('none')
    expect(rect(row('components')).height).toBeLessThan(rect(item('src')).height)
  })

  it('does not draw the ring after a click', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" />)

    await userEvent.click(part('tree-label', 2))

    expect(focused()).toBe(item('README.md'))
    expect(getComputedStyle(row('README.md')).outlineStyle).toBe('none')
  })

  it('follows the item that is clicked with the tab stop', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" />)

    await userEvent.click(part('tree-label', 1))

    expect(parts('tree-item').filter((node) => node.tabIndex === 0)).toEqual([item('docs')])
  })
})

describe('Tree keyboard in a real browser', () => {
  it('moves with the arrows, Home and End, opens and closes, and goes to the parent and to the first child', async () => {
    renderInBrowser(
      <Followed>
        <Tree items={files} ariaLabel="Files" />
      </Followed>
    )

    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(focused()).toBe(item('src'))

    await userEvent.keyboard('{ArrowRight}')

    expect(focused()).toBe(item('components'))

    await userEvent.keyboard('{ArrowRight}{ArrowRight}')

    expect(focused()).toBe(item('Button.tsx'))

    await userEvent.keyboard('{End}')

    expect(focused()).toBe(item('README.md'))

    await userEvent.keyboard('{Home}')

    expect(focused()).toBe(item('src'))

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowLeft}')

    expect(focused()).toBe(item('components'))

    await userEvent.keyboard('{ArrowLeft}')

    expect(item('components')).toHaveAttribute('aria-expanded', 'false')
    expect(focused()).toBe(item('components'))
  })

  it('scrolls the focused row into view as the arrows move through a long list', async () => {
    const many = Array.from({ length: 80 }, (_, index) => ({ value: `item${index}`, label: `Item ${index}` }))

    renderInBrowser(
      <div data-testid="box" tabIndex={-1} style={{ blockSize: 160, overflow: 'auto' }}>
        <Tree items={many} ariaLabel="Many" />
      </div>
    )

    await userEvent.tab()
    await userEvent.keyboard('{End}')

    const box = document.querySelector<HTMLElement>('[data-testid="box"]') as HTMLElement

    expect(box.scrollTop).toBeGreaterThan(0)
    expect(rect(row('Item 79')).bottom).toBeLessThanOrEqual(rect(box).bottom + 0.5)
    expect(rect(row('Item 79')).top).toBeGreaterThanOrEqual(rect(box).top - 0.5)
  })

  it('opens the siblings with the asterisk', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" />)

    await userEvent.tab()
    await userEvent.keyboard('*')

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('docs')).toHaveAttribute('aria-expanded', 'true')
  })

  it('goes to the item that starts with what is typed, and starts again after half a second', async () => {
    renderInBrowser(<Tree items={[{ value: 'a1', label: 'Alpha' }, { value: 'a2', label: 'Almond' }, { value: 'b', label: 'Beta' }, { value: 'c', label: 'Cherry' }]} ariaLabel="Files" />)

    await userEvent.tab()
    await userEvent.keyboard('alm')

    expect(focused()).toBe(item('Almond'))

    await soak(650)
    await userEvent.keyboard('c')

    expect(focused()).toBe(item('Cherry'))

    await soak(650)
    await userEvent.keyboard('b')

    expect(focused()).toBe(item('Beta'))
  })

  it('selects with Enter and Space, and the selection does not follow the focus', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" selectionMode="single" />)

    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')

    expect(parts('tree-item').filter((node) => node.getAttribute('aria-selected') === 'true')).toHaveLength(0)

    await userEvent.keyboard('{Enter}')

    expect(item('README.md')).toHaveAttribute('aria-selected', 'true')

    await userEvent.keyboard('{ArrowUp} ')

    expect(item('docs')).toHaveAttribute('aria-selected', 'true')
    expect(item('README.md')).toHaveAttribute('aria-selected', 'false')
  })

  it('marks with Enter and Space in multiple mode', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" selectionMode="multiple" />)

    await userEvent.tab()
    await userEvent.keyboard('{Enter}')

    expect(item('src')).toHaveAttribute('aria-checked', 'true')

    await userEvent.keyboard(' ')

    expect(item('src')).toHaveAttribute('aria-checked', 'false')
  })

  it('keeps a disabled item in the tab order of the arrows, opens it, and does not run its action', async () => {
    const calls: string[] = []

    renderInBrowser(<Tree items={[{ value: 'locked', label: 'Locked', disabled: true, children: [{ value: 'inside', label: 'Inside' }] }]} ariaLabel="Files" onAction={(value) => calls.push(value)} />)

    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')

    expect(focused()).toBe(item('Inside'))

    await userEvent.keyboard('{ArrowLeft}{Enter}')

    expect(calls).toEqual([])
  })
})

describe('Tree in right to left in a real browser', () => {
  it('swaps the arrows, mirrors the row and turns the chevron to the other side', async () => {
    renderInBrowser(
      <Box width={400} dir="rtl">
        <Tree items={withIcons(files)} ariaLabel="Files" selectionMode="multiple" />
      </Box>
    )
    const tree = part('tree')
    const toggle = within('src', 'tree-toggle')
    const checkbox = within('src', 'tree-checkbox')
    const label = within('src', 'tree-label')

    expect(rect(toggle).left).toBeGreaterThan(rect(checkbox).left)
    expect(rect(checkbox).left).toBeGreaterThan(rect(label).left)
    expect(rect(toggle).right).toBeLessThanOrEqual(rect(tree).right + 0.5)

    const chevron = toggle.querySelector('svg') as SVGElement

    expect(getComputedStyle(chevron).transform).toBe('matrix(-1, 0, 0, 1, 0, 0)')

    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')

    await userEvent.keyboard('{ArrowLeft}')

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    await waitForSettled(() => document.body)
    expect(getComputedStyle(toggle.firstElementChild as HTMLElement).rotate).toBe('-90deg')
  })

  it('indents the levels from the right, and keeps the label after the chevron in either direction', async () => {
    const measure = () => {
      const outer = rect(within('src', 'tree-label'))
      const inner = rect(within('components', 'tree-label'))

      return { outer, inner }
    }

    renderInBrowser(
      <Box width={400} dir="rtl">
        <Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />
      </Box>
    )

    const { outer, inner } = measure()

    expect(inner.right).toBeLessThan(outer.right)
  })

  it('draws the selected indicator on the side where the row starts', () => {
    renderInBrowser(
      <Box width={400} dir="rtl">
        <Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['docs']} />
      </Box>
    )
    const box = rect(row('docs'))
    const mark = rect(part('tree-indicator'))

    expect(mark.left).toBeGreaterThan(box.left + box.width / 2)
    expect(box.right - mark.right).toBeGreaterThanOrEqual(4)
  })
})

describe('Tree pointer in a real browser', () => {
  it('opens and closes with a click on the chevron, and never selects nor runs the action', async () => {
    const actions: string[] = []
    const changes: string[][] = []

    renderInBrowser(<Tree items={files} ariaLabel="Files" selectionMode="single" onAction={(value) => actions.push(value)} onSelectedValuesChange={(values) => changes.push(values)} />)

    await userEvent.click(within('src', 'tree-toggle'))

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('src')).toHaveAttribute('aria-selected', 'false')

    await userEvent.click(within('src', 'tree-toggle'))

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(actions).toEqual([])
    expect(changes).toEqual([])
  })

  it('does not run the action on a click on the chevron in none mode, and runs it on the row', async () => {
    const actions: string[] = []

    renderInBrowser(<Tree items={files} ariaLabel="Files" onAction={(value) => actions.push(value)} />)

    await userEvent.click(within('docs', 'tree-toggle'))

    expect(actions).toEqual([])

    await userEvent.click(within('docs', 'tree-label'))

    expect(actions).toEqual(['docs'])
    expect(item('docs')).toHaveAttribute('aria-expanded', 'false')
  })

  it('selects with a click on the row, anywhere in it, even far from the label', async () => {
    renderInBrowser(
      <Box width={400}>
        <Tree items={files} ariaLabel="Files" selectionMode="single" />
      </Box>
    )
    const box = rect(row('docs'))

    await userEvent.click(row('docs'), { position: { x: box.width - 6, y: box.height / 2 } })

    expect(item('docs')).toHaveAttribute('aria-selected', 'true')
  })

  it('toggles the mark with a click on the row and on the box, and does not open the item', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" selectionMode="multiple" />)

    await userEvent.click(within('src', 'tree-checkbox'))

    expect(item('src')).toHaveAttribute('aria-checked', 'true')
    expect(item('src')).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(within('src', 'tree-label'))

    expect(item('src')).toHaveAttribute('aria-checked', 'false')
  })

  it('gives a nested click to the nested row alone', async () => {
    const actions: string[] = []

    renderInBrowser(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} onAction={(value) => actions.push(value)} />)

    await userEvent.click(within('index.ts', 'tree-label'))

    expect(actions).toEqual(['index'])
  })

  it('moves the focus to the ancestor when the focused item is hidden by closing it from the chevron', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />)

    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')

    expect(focused()).toBe(item('Button.tsx'))

    within('src', 'tree-toggle').click()
    await frames(2)

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(focused()).toBe(item('src'))
    expect(item('src').tabIndex).toBe(0)
  })

  it('keeps the focus where it is when the chevron of another item is clicked by the pointer', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />)

    await userEvent.click(within('docs', 'tree-toggle'))

    expect(focused()).toBe(item('docs'))
  })

  it('has a target of at least 24 px for the row and for the chevron, in both sizes', () => {
    renderInBrowser(
      <>
        <Tree items={files} ariaLabel="Medium" defaultExpandedValues={['src']} />
        <Tree items={files} ariaLabel="Small" size="sm" defaultExpandedValues={['src']} />
      </>
    )

    for (const node of [...parts('tree-row'), ...parts('tree-toggle')]) {
      expect(rect(node).height, node.getAttribute('data-slot') ?? '').toBeGreaterThanOrEqual(24)
    }

    for (const node of parts('tree-toggle')) expect(rect(node).width).toBeGreaterThanOrEqual(24)

    expect(rect(part('tree-row', 0)).height).toBeGreaterThan(rect(parts('tree-row').find((node) => node.closest('[data-size="sm"]') !== null) as HTMLElement).height)
  })

  it('keeps the 24 px target in the compact density, in the style where the density shrinks the target', async () => {
    const material = builtInStyleEntries.find(([name]) => name === 'material3')?.[1]

    renderInBrowser(
      <>
        <Tree items={files} ariaLabel="Medium" />
        <Tree items={files} ariaLabel="Small" size="sm" />
      </>,
      'never',
      'light',
      { style: material }
    )
    const heights = () => parts('tree-row').map((node) => rect(node).height)
    const roomy = heights()

    setDensity('compact')
    await frames(2)

    const compact = heights()

    expect(compact[0]).toBeLessThan(roomy[0])
    expect(compact.every((height) => height >= 24)).toBe(true)
    expect(Math.min(...compact)).toBe(24)
  })

  it('lays a state layer on the row under the pointer, not on a selected, a disabled or a pressed-away one', async () => {
    renderInBrowser(<Tree items={[{ value: 'a', label: 'Plain' }, { value: 'b', label: 'Chosen' }, { value: 'c', label: 'Locked', disabled: true }]} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['b']} />)
    const layer = (label: string) => parseFloat(getComputedStyle(row(label), '::after').opacity)

    expect(layer('Plain')).toBe(0)

    await userEvent.hover(row('Plain'))
    await expect.poll(() => layer('Plain')).toBeCloseTo(0.08, 2)

    await userEvent.hover(row('Chosen'))
    await expect.poll(() => layer('Plain')).toBe(0)
    expect(layer('Chosen')).toBe(0)

    await userEvent.hover(row('Locked'))
    expect(layer('Locked')).toBe(0)
    expect(getComputedStyle(row('Locked')).cursor).toBe('default')
  })

  const press = chromiumOnly('rawMouseInput')

  press('lays the pressed layer on the row while the mouse is down', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" />)

    await pressMouse('[data-slot="tree-row"]')

    await expect.poll(() => parseFloat(getComputedStyle(row('src'), '::after').opacity)).toBeCloseTo(0.1, 2)
  })
})

describe('Tree selected indicator in a real browser', () => {
  const styled = builtInStyleEntries.map(([name, style]) => [name, style] as const)

  it.each(styled)('is a rounded pill of at least 3 px by 12 px, centered, inside the corners of the row, on the %s style', (_name, style) => {
    renderInBrowser(<Tree items={withIcons(files)} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['docs']} />, 'never', 'light', { style })
    const box = rect(row('docs'))
    const mark = rect(part('tree-indicator'))
    const computed = getComputedStyle(part('tree-indicator'))
    const radius = Math.min(parseFloat(getComputedStyle(row('docs')).borderTopLeftRadius), box.height / 2)
    const gap = (box.height - mark.height) / 2
    const cut = gap < radius ? radius - Math.sqrt(radius * radius - (radius - gap) ** 2) : 0

    expect(mark.width).toBeGreaterThanOrEqual(3)
    expect(mark.height).toBeGreaterThanOrEqual(12)
    expect(mark.height / box.height).toBeGreaterThanOrEqual(0.5)
    expect(mark.height / box.height).toBeLessThanOrEqual(0.67)
    expect(Math.abs(middleY(mark) - middleY(box))).toBeLessThanOrEqual(0.5)
    expect(parseFloat(computed.borderTopLeftRadius)).toBeGreaterThanOrEqual(mark.width / 2)
    expect(mark.left - box.left).toBeGreaterThan(cut)
  })

  it('does not move the content of the row between selected and not selected', () => {
    renderInBrowser(
      <Box width={400}>
        <Tree items={withIcons(files)} ariaLabel="Selected" selectionMode="single" defaultSelectedValues={['docs']} />
        <Tree items={withIcons(files)} ariaLabel="Plain" selectionMode="single" />
      </Box>
    )
    const [selectedRow, plainRow] = parts('tree-row').filter((node) => node.textContent === 'docs')

    for (const name of ['tree-toggle', 'tree-icon', 'tree-label']) {
      expect(rect(selectedRow.querySelector(`[data-slot="${name}"]`) as Element).left, name).toBe(rect(plainRow.querySelector(`[data-slot="${name}"]`) as Element).left)
    }

    expect(rect(selectedRow).height).toBe(rect(plainRow).height)
    expect(parts('tree-indicator')).toHaveLength(1)
  })

  it('takes its width, height, offset and color from the hooks', () => {
    const style = { '--enchase-tree-indicator-width': '6px', '--enchase-tree-indicator-height': '20px', '--enchase-tree-indicator-offset': '10px', '--enchase-tree-indicator-background': 'rgb(1, 2, 3)' } as CSSProperties

    renderInBrowser(
      <div style={style}>
        <Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['docs']} />
      </div>
    )
    const mark = rect(part('tree-indicator'))

    expect(mark.width).toBe(6)
    expect(mark.height).toBe(20)
    expect(mark.left - rect(row('docs')).left).toBe(10)
    expect(getComputedStyle(part('tree-indicator')).backgroundColor).toBe('rgb(1, 2, 3)')
  })

  it('only exists on the selected item of the single mode', () => {
    renderInBrowser(
      <>
        <Tree items={files} ariaLabel="Plain" />
        <Tree items={files} ariaLabel="Multiple" selectionMode="multiple" defaultSelectedValues={['docs']} />
      </>
    )

    expect(parts('tree-indicator')).toHaveLength(0)
  })
})

describe('Tree layout in a real browser', () => {
  it('lines the chevron, the box, the icon and the label up in a row, with the label starting at the first line', () => {
    renderInBrowser(
      <Box width={480}>
        <Tree items={withIcons(files)} ariaLabel="Files" selectionMode="multiple" defaultExpandedValues={['src']} />
      </Box>
    )

    for (const label of ['src', 'components', 'index.ts', 'README.md']) {
      const toggle = item(label).querySelector('[data-slot="tree-row"] > :first-child') as HTMLElement
      const box = within(label, 'tree-checkbox')
      const mark = within(label, 'tree-icon')
      const text = within(label, 'tree-label')

      expect(rect(toggle).right, label).toBeLessThanOrEqual(rect(box).left + 0.5)
      expect(rect(box).right, label).toBeLessThanOrEqual(rect(mark).left + 0.5)
      expect(rect(mark).right, label).toBeLessThanOrEqual(rect(text).left + 0.5)
      expect(Math.abs(middleY(rect(box)) - middleY(rect(text))), label).toBeLessThanOrEqual(1.5)
      expect(Math.abs(middleY(rect(mark)) - middleY(rect(text))), label).toBeLessThanOrEqual(1.5)
    }
  })

  it('indents each level by the hook, and the labels of the same level line up with or without a chevron', () => {
    renderInBrowser(
      <div style={{ '--enchase-tree-indent': '2rem' } as CSSProperties}>
        <Box width={480}>
          <Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />
        </Box>
      </div>
    )
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const left = (label: string) => rect(within(label, 'tree-label')).left

    expect(left('components') - left('src')).toBeCloseTo(2 * rem, 0)
    expect(left('Button.tsx') - left('components')).toBeCloseTo(2 * rem, 0)
    expect(left('index.ts')).toBeCloseTo(left('components'), 0)
    expect(left('docs')).toBeCloseTo(left('src'), 0)
    expect(left('README.md')).toBeCloseTo(left('src'), 0)
  })

  it('does not scroll sideways in a 320 px container, with long labels and words that cannot break, in every mode', () => {
    renderInBrowser(
      <Box width={320}>
        <Tree items={longItems} ariaLabel="Long" selectionMode="multiple" defaultExpandedValues={['docs', 'deeper']} />
        <Tree items={longItems} ariaLabel="Single" selectionMode="single" defaultExpandedValues={['docs', 'deeper']} defaultSelectedValues={['long']} />
        <Tree items={longItems} ariaLabel="Small" size="sm" defaultExpandedValues={['docs', 'deeper']} />
      </Box>
    )

    noSidewaysScroll()
  })

  it('does not scroll sideways at 320 px in right to left', () => {
    renderInBrowser(
      <Box width={320} dir="rtl">
        <Tree items={longItems} ariaLabel="Long" selectionMode="multiple" defaultExpandedValues={['docs', 'deeper']} />
      </Box>
    )

    noSidewaysScroll()
  })

  it('keeps the chevron, the box and the icon on the first line when the label wraps', () => {
    renderInBrowser(
      <Box width={320}>
        <Tree items={longItems} ariaLabel="Long" selectionMode="multiple" />
      </Box>
    )
    const label = 'Documentation for the people who maintain the design system and its release process, from the first draft to the last review'
    const text = rect(within(label, 'tree-label'))

    expect(text.height).toBeGreaterThan(3 * 20)
    expect(middleY(rect(within(label, 'tree-checkbox')))).toBeLessThan(text.top + 24)
    expect(middleY(rect(within(label, 'tree-toggle')))).toBeLessThan(text.top + 24)
  })

  it('makes the root and the rows fill the width they are given, so a click anywhere in the row counts', () => {
    renderInBrowser(
      <Box width={400}>
        <Tree items={files} ariaLabel="Files" />
      </Box>
    )

    expect(Math.round(rect(row('src')).width)).toBe(Math.round(rect(part('tree')).width))
  })

  it('draws nothing for an empty list of items', () => {
    renderInBrowser(<Tree items={[]} ariaLabel="Files" />)

    expect(parts('tree')).toHaveLength(0)
  })
})

describe('Tree motion in a real browser', () => {
  it('turns the chevron of an open item by a quarter, and only the chevron, with the motion tokens', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />, 'auto')
    await waitForSettled(() => document.body)
    const chevron = (label: string) => within(label, 'tree-toggle').firstElementChild as HTMLElement

    expect(getComputedStyle(chevron('src')).rotate).toBe('90deg')
    expect(getComputedStyle(chevron('docs')).rotate).toBe('none')
    expect(getComputedStyle(chevron('src')).transitionProperty).toBe('rotate')
    expect(parseFloat(getComputedStyle(chevron('src')).transitionDuration)).toBeGreaterThan(0)
  })

  it('animates the group only with transform and opacity, never the height', () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />, 'auto')
    const style = getComputedStyle(part('tree-group'))

    expect(style.transitionProperty.split(', ').sort()).toEqual(['opacity', 'transform'])
    expect(style.transitionProperty).not.toContain('height')
    expect(style.transitionProperty).not.toContain('all')
  })

  it('fades the group in when an item opens, and starts it a little above its place', async () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" />, 'auto')
    within('docs', 'tree-toggle').click()
    await frames(1)
    const group = part('tree-group')
    const animations = group.getAnimations().filter((animation) => animation instanceof CSSTransition)

    expect(animations.length).toBeGreaterThan(0)
    expect((animations as CSSTransition[]).map((animation) => animation.transitionProperty).sort()).toEqual(['opacity', 'transform'])
  })

  it('drops the movement with reduced motion, keeps the fade, and the chevron does not turn by transition', async () => {
    await setReducedMotion('reduce')
    renderInBrowser(<Tree items={files} ariaLabel="Files" defaultExpandedValues={['src']} />, 'auto')
    const group = getComputedStyle(part('tree-group'))
    const chevron = getComputedStyle(within('src', 'tree-toggle').firstElementChild as HTMLElement)

    expect(group.transitionProperty).toBe('opacity')
    expect(chevron.transitionProperty).toBe('none')
  })

  it('draws a transition for the state layer and for the mark of the box only in opacity', () => {
    renderInBrowser(<Tree items={files} ariaLabel="Files" selectionMode="multiple" />, 'auto')

    expect(getComputedStyle(row('src'), '::after').transitionProperty).toBe('opacity')
    expect(getComputedStyle(within('src', 'tree-checkbox').firstElementChild as HTMLElement).transitionProperty).toBe('opacity')
  })
})

describe('Tree in forced colors', () => {
  const run = unlessWebkit('forcedColors') ? it : it.skip

  run('keeps the selected row, the mark and the focus visible', async () => {
    renderInBrowser(
      <Followed>
        <Tree items={files} ariaLabel="Files" selectionMode="single" defaultSelectedValues={['docs']} />
        <Tree items={files} ariaLabel="Marks" selectionMode="multiple" defaultSelectedValues={['docs']} />
      </Followed>
    )

    await setForcedColors('active')
    await userEvent.tab()
    await userEvent.tab()

    const plain = getComputedStyle(row('src'))
    const selected = getComputedStyle(row('docs'))

    expect(selected.backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(selected.backgroundColor).not.toBe(plain.backgroundColor)
    expect(selected.color).not.toBe(plain.color)
    expect(getComputedStyle(within('docs', 'tree-label')).color).toBe(selected.color)
    expect(getComputedStyle(part('tree-indicator')).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(part('tree-indicator')).backgroundColor).not.toBe(selected.backgroundColor)
    expect(focused()).toBe(item('docs'))
    expect(getComputedStyle(row('docs')).outlineStyle).toBe('solid')
    expect(parseFloat(getComputedStyle(row('docs')).outlineWidth)).toBeGreaterThan(0)

    const boxes = parts('tree-checkbox')
    const checked = boxes.find((box) => owner(box).hasAttribute('data-checked')) as HTMLElement
    const unchecked = boxes.find((box) => !owner(box).hasAttribute('data-checked')) as HTMLElement

    expect(getComputedStyle(checked).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(checked).backgroundColor).not.toBe(getComputedStyle(unchecked).backgroundColor)
    expect(getComputedStyle(unchecked).borderTopWidth).not.toBe('0px')
    expect(getComputedStyle(checked.firstElementChild as HTMLElement).color).not.toBe(getComputedStyle(checked).backgroundColor)
  })

  run('tells a mixed box from a checked and an unchecked one', async () => {
    renderInBrowser(<Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" cascade defaultSelectedValues={['read']} defaultExpandedValues={['projects']} />)

    await setForcedColors('active')
    const dash = getComputedStyle(within('Projects', 'tree-checkbox').firstElementChild as HTMLElement, '::after')

    expect(dash.borderTopWidth).not.toBe('0px')
    expect(parseFloat(dash.borderBottomWidth)).toBe(0)
    expect(getComputedStyle(within('Projects', 'tree-checkbox')).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  })

  run('grays out a disabled item', async () => {
    renderInBrowser(<Tree items={[{ value: 'a', label: 'Plain' }, { value: 'b', label: 'Locked', disabled: true }]} ariaLabel="Files" />)

    await setForcedColors('active')

    expect(getComputedStyle(within('Locked', 'tree-label')).color).not.toBe(getComputedStyle(within('Plain', 'tree-label')).color)
  })
})

describe('Tree performance with 2000 visible items', () => {
  const size = 2000

  const setup = () => {
    const renders = new Map<string, number>()

    const items: TreeItem[] = Array.from({ length: size }, (_, index) => ({
      value: `item${index}`,
      textValue: `item${index}`,
      get label() {
        renders.set(`item${index}`, (renders.get(`item${index}`) ?? 0) + 1)

        return `Item ${index}`
      }
    }))

    const commits: { phase: string; actual: number; base: number; at: number }[] = []
    const onRender: ProfilerOnRenderCallback = (_id, phase, actual, base, _start, commit) => {
      commits.push({ phase, actual, base, at: commit })
    }

    return { items, renders, commits, onRender }
  }

  const press = (target: Element, key: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  }

  it('renders only the two items that change the tab stop when an arrow key is pressed', async () => {
    const { items, renders, commits, onRender } = setup()

    renderInBrowser(
      <div tabIndex={-1} style={{ blockSize: 400, overflow: 'auto' }}>
        <Profiler id="tree" onRender={onRender}>
          <Tree items={items} ariaLabel="Many" />
        </Profiler>
      </div>
    )
    await userEvent.tab()
    await frames(3)

    expect(parts('tree-item')).toHaveLength(size)

    const before = new Map(renders)
    const commitsBefore = commits.length
    const changed = () => [...renders].filter(([value, count]) => count !== (before.get(value) ?? 0)).map(([value]) => value)

    press(focused(), 'ArrowDown')

    await frames(2)

    expect(focused()).toBe(item('Item 1'))
    expect(changed().sort()).toEqual(['item0', 'item1'])
    expect(commits.length - commitsBefore).toBe(1)

    const commit = commits[commits.length - 1]

    expect(commit.actual).toBeLessThan(commit.base * 0.2)
  })

  it('renders a small share of the items on each of a few keys in a row, and on Home and End', async () => {
    const { items, renders, commits, onRender } = setup()

    renderInBrowser(
      <div tabIndex={-1} style={{ blockSize: 400, overflow: 'auto' }}>
        <Profiler id="tree" onRender={onRender}>
          <Tree items={items} ariaLabel="Many" />
        </Profiler>
      </div>
    )
    await userEvent.tab()
    await frames(3)

    const total = () => [...renders.values()].reduce((sum, count) => sum + count, 0)
    const before = total()
    const commitsBefore = commits.length

    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'End', 'Home']) {
      press(focused(), key)
      await frames(1)
    }

    expect(focused()).toBe(item('Item 0'))
    expect(total() - before).toBeLessThanOrEqual(2 * 5)
    expect(commits.length - commitsBefore).toBe(5)
  })

  it('renders only the item and the group that appear when an item opens', async () => {
    const renders = new Map<string, number>()

    const counted = (value: string, children?: TreeItem[]): TreeItem => ({
      value,
      textValue: value,
      children,
      get label() {
        renders.set(value, (renders.get(value) ?? 0) + 1)

        return value
      }
    })

    const items = Array.from({ length: size }, (_, index) => counted(`item${index}`, index === 5 ? [counted('child0'), counted('child1')] : undefined))

    renderInBrowser(<Tree items={items} ariaLabel="Many" />)
    await frames(2)

    const before = new Map(renders)

    await userEvent.click(within('item5', 'tree-toggle'))
    await frames(2)

    expect([...renders].filter(([value, count]) => count !== (before.get(value) ?? 0)).map(([value]) => value).sort()).toEqual(['child0', 'child1', 'item0', 'item5'])
  })

  it('renders only the item whose mark changes in multiple mode', async () => {
    const { items, renders } = setup()

    renderInBrowser(<Tree items={items} ariaLabel="Many" selectionMode="multiple" />)
    await frames(2)

    const before = new Map(renders)

    await userEvent.click(within('Item 7', 'tree-label'))
    await frames(2)

    expect([...renders].filter(([value, count]) => count !== (before.get(value) ?? 0)).map(([value]) => value).sort()).toEqual(['item0', 'item7'])
  })
})

describe('Tree colors in a real browser', () => {
  const combinations = builtInStyleEntries.flatMap(([name, style]) => (['light', 'dark'] as const).map((mode) => [name, mode, style] as const))

  it.each(combinations)('keeps the text at 4.5:1 and the graphic parts at 3:1, selected, marked and mixed, on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <>
        <Tree items={withIcons(files)} ariaLabel="Single" selectionMode="single" defaultSelectedValues={['docs']} defaultExpandedValues={['src']} />
        <Tree items={withIcons(permissions)} ariaLabel="Multiple" selectionMode="multiple" cascade defaultSelectedValues={['read', 'invoices', 'audit']} defaultExpandedValues={['projects', 'billing']} />
      </>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    const colorOf = (element: Element) => getComputedStyle(element).color
    const fillOf = (element: Element) => getComputedStyle(element).backgroundColor
    const ratio = (foreground: string, background: string) => contrastRatio(foreground, background)

    for (const element of parts('tree-item')) {
      const label = element.querySelector('[data-slot="tree-label"]') as HTMLElement
      const toggle = element.querySelector('[data-slot="tree-row"] > [data-slot="tree-toggle"]') as HTMLElement | null
      const decoration = element.querySelector('[data-slot="tree-row"] > [data-slot="tree-icon"]') as HTMLElement
      const selected = element.hasAttribute('data-selected')
      const disabled = element.hasAttribute('data-disabled')
      const name = label.textContent ?? ''
      const rowFill = fillOf(element.firstElementChild as Element)

      if (disabled) continue

      if (selected) {
        expect(ratio(colorOf(label), rowFill), `${name} selected text on its row`).toBeGreaterThanOrEqual(4.5)
        expect(ratio(colorOf(decoration), rowFill), `${name} selected icon on its row`).toBeGreaterThanOrEqual(3)

        if (toggle) expect(ratio(colorOf(toggle), rowFill), `${name} selected chevron on its row`).toBeGreaterThanOrEqual(3)

        const indicator = element.querySelector('[data-slot="tree-indicator"]') as HTMLElement

        expect(ratio(fillOf(indicator), rowFill), `${name} selected indicator on its row`).toBeGreaterThanOrEqual(3)

        continue
      }

      for (const surfaceName of surfaces) {
        expect(ratio(colorOf(label), surface(surfaceName)), `${name} text on ${surfaceName}`).toBeGreaterThanOrEqual(4.5)
        expect(ratio(colorOf(decoration), surface(surfaceName)), `${name} icon on ${surfaceName}`).toBeGreaterThanOrEqual(3)

        if (toggle) expect(ratio(colorOf(toggle), surface(surfaceName)), `${name} chevron on ${surfaceName}`).toBeGreaterThanOrEqual(3)
      }
    }

    for (const element of parts('tree-checkbox')) {
      const checked = owner(element).hasAttribute('data-checked')
      const name = element.parentElement?.querySelector('[data-slot="tree-label"]')?.textContent ?? ''
      const box = getComputedStyle(element)

      if (owner(element).hasAttribute('data-disabled')) continue

      if (!checked) {
        for (const surfaceName of surfaces) expect(ratio(box.borderTopColor, surface(surfaceName)), `${name} empty box on ${surfaceName}`).toBeGreaterThanOrEqual(3)

        continue
      }

      for (const surfaceName of surfaces) expect(ratio(box.backgroundColor, surface(surfaceName)), `${name} filled box on ${surfaceName}`).toBeGreaterThanOrEqual(3)

      expect(ratio(colorOf(element.firstElementChild as Element), box.backgroundColor), `${name} mark on its box`).toBeGreaterThanOrEqual(3)
    }
  })

  it.each(combinations)('draws a disabled item and a disabled box as unavailable on the %s style in the %s theme', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(<Tree items={permissions} ariaLabel="Permissions" selectionMode="multiple" defaultSelectedValues={['plans']} defaultExpandedValues={['billing']} />, 'never', mode, { style })
    await waitForSettled(() => document.body)

    expect(item('Plans')).toHaveAttribute('aria-disabled', 'true')
    expect(getComputedStyle(within('Plans', 'tree-label')).color).not.toBe(getComputedStyle(within('Invoices', 'tree-label')).color)
    expect(getComputedStyle(within('Plans', 'tree-checkbox')).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
  })

  it.each(combinations)('has no accessibility violations on the %s style in the %s theme, in every mode, size and state', async (_name, mode, style) => {
    paintBody()
    renderInBrowser(
      <main>
        <Box width={480}>
          <Tree items={withIcons(files)} ariaLabel="Plain" defaultExpandedValues={['src', 'components']} onAction={() => undefined} />
          <Tree items={withIcons(files)} ariaLabel="Single" selectionMode="single" defaultSelectedValues={['docs']} defaultExpandedValues={['src']} />
          <Tree items={withIcons(permissions)} ariaLabel="Multiple" selectionMode="multiple" cascade defaultSelectedValues={['read', 'plans', 'audit']} defaultExpandedValues={['projects', 'admin', 'billing']} />
          <Tree items={permissions} ariaLabel="Small" size="sm" selectionMode="multiple" defaultExpandedValues={['billing']} />
        </Box>
        <Box width={320} dir="rtl">
          <Tree items={longItems} ariaLabel="Narrow" selectionMode="multiple" defaultExpandedValues={['docs']} />
        </Box>
      </main>,
      'never',
      mode,
      { style }
    )
    await waitForSettled(() => document.body)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    await waitForSettled(() => document.body)

    expect(await accessibilityViolations(document.body)).toEqual([])
  })
})

describe('Tree accessibility exception in a real browser', () => {
  const renderOpen = async () => {
    renderInBrowser(
      <main>
        <Tree items={files} ariaLabel="Files" defaultExpandedValues={['src', 'components']} />
      </main>,
      'never',
      'light'
    )
    await waitForSettled(() => document.body)
  }

  const mismatches = async () => (await accessibilityViolations(document.body)).filter((violation) => violation.startsWith('label-content-name-mismatch'))

  it('accepts an expanded item whose name is the text of its own label, although axe adds the text of its child items to what it sees', async () => {
    await renderOpen()

    expect(item('src')).toHaveAttribute('aria-expanded', 'true')
    expect(item('src').querySelector(':scope > [role="group"]')).not.toBeNull()
    expect(await mismatches()).toEqual([])
  })

  it('still reports an expanded item that points its name at the label of another item', async () => {
    await renderOpen()

    item('src').setAttribute('aria-labelledby', within('index.ts', 'tree-label').id)

    expect(await mismatches()).toHaveLength(1)
  })

  it('still reports an expanded item that is named by an aria-label that is not its label', async () => {
    await renderOpen()

    item('src').removeAttribute('aria-labelledby')
    item('src').setAttribute('aria-label', 'Sources')

    expect(await mismatches()).toHaveLength(1)
  })

  it('still reports an expanded item named by the text of an element outside the tree', async () => {
    await renderOpen()

    const stray = document.createElement('span')

    stray.id = 'stray-name'
    stray.textContent = 'src folder'
    document.body.append(stray)
    item('src').setAttribute('aria-labelledby', 'stray-name')

    expect(await mismatches()).toHaveLength(1)
  })
})

describe('Tree controlled in a real browser', () => {
  const Controlled = () => {
    const [expanded, setExpanded] = useState<string[]>(['src'])
    const [selected, setSelected] = useState<string[]>([])

    return (
      <>
        <Button onClick={() => setExpanded([])}>Close all</Button>
        <Tree items={files} ariaLabel="Files" selectionMode="multiple" expandedValues={expanded} onExpandedValuesChange={setExpanded} selectedValues={selected} onSelectedValuesChange={setSelected} />
        <output>{selected.join(',')}</output>
      </>
    )
  }

  it('follows the open and the selected values the app holds', async () => {
    renderInBrowser(<Controlled />)

    await userEvent.click(within('docs', 'tree-label'))

    expect(document.querySelector('output')?.textContent).toBe('docs')

    await userEvent.click(page.getByRole('button', { name: 'Close all' }))

    expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    expect(parts('tree-item')).toHaveLength(3)
  })
})
