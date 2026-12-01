import { describe, expect, it } from 'vitest'

import { buildTreeModel, initialActive, resolveActive, siblingsOf, textOf, visibleValues } from '@components/common/Tree/treeModel.ts'

import type { TreeItem, TreeMark } from '@components/common/Tree/types.ts'

const items: TreeItem[] = [
  {
    value: 'src',
    label: 'src',
    children: [
      { value: 'components', label: 'components', children: [{ value: 'button', label: 'Button.tsx' }, { value: 'card', label: 'Card.tsx' }] },
      { value: 'index', label: 'index.ts' }
    ]
  },
  { value: 'docs', label: 'docs', children: [] },
  { value: 'readme', label: <strong>README</strong>, textValue: 'Readme' }
]

describe('buildTreeModel', () => {
  const model = buildTreeModel(items)

  it('lists the nodes depth first and the roots in order', () => {
    expect([...model.nodes.keys()]).toEqual(['src', 'components', 'button', 'card', 'index', 'docs', 'readme'])
    expect(model.roots).toEqual(['src', 'docs', 'readme'])
  })

  it('records the parent, the level and the children of each node', () => {
    expect(model.nodes.get('src')).toMatchObject({ parent: undefined, level: 1, opens: true, childValues: ['components', 'index'] })
    expect(model.nodes.get('button')).toMatchObject({ parent: 'components', level: 3, opens: false, childValues: [] })
  })

  it('treats an item with empty children as one that opens, and an item without children as a leaf', () => {
    expect(model.nodes.get('docs')).toMatchObject({ opens: true, childValues: [] })
    expect(model.nodes.get('readme')?.opens).toBe(false)
  })

  it('keeps the first of two items with the same value', () => {
    const duplicated = buildTreeModel([{ value: 'a', label: 'first' }, { value: 'a', label: 'second' }])

    expect(duplicated.nodes.size).toBe(1)
    expect(duplicated.nodes.get('a')?.item.label).toBe('first')
  })

  it('makes an item disabled when it, or any of its ancestors, is', () => {
    const locked = buildTreeModel([{ value: 'a', label: 'a', children: [{ value: 'b', label: 'b', disabled: true, children: [{ value: 'c', label: 'c', children: [{ value: 'd', label: 'd' }] }] }, { value: 'e', label: 'e' }] }])

    expect([...locked.nodes].map(([value, node]) => [value, node.disabled])).toEqual([['a', false], ['b', true], ['c', true], ['d', true], ['e', false]])
  })

  it('builds an empty model for no items', () => {
    expect(buildTreeModel([])).toEqual({ nodes: new Map(), roots: [] })
  })
})

describe('siblingsOf', () => {
  const model = buildTreeModel(items)

  it('gives the roots for a root and the children of the parent for the others', () => {
    expect(siblingsOf(model, 'docs')).toEqual(['src', 'docs', 'readme'])
    expect(siblingsOf(model, 'card')).toEqual(['button', 'card'])
    expect(siblingsOf(model, 'missing')).toEqual(['src', 'docs', 'readme'])
  })
})

describe('visibleValues', () => {
  const model = buildTreeModel(items)

  it('shows only the roots when nothing is open', () => {
    expect(visibleValues(model, new Set())).toEqual(['src', 'docs', 'readme'])
  })

  it('shows the children of every open item that is itself visible', () => {
    expect(visibleValues(model, new Set(['src']))).toEqual(['src', 'components', 'index', 'docs', 'readme'])
    expect(visibleValues(model, new Set(['src', 'components']))).toEqual(['src', 'components', 'button', 'card', 'index', 'docs', 'readme'])
  })

  it('hides the children of an open item whose parent is closed', () => {
    expect(visibleValues(model, new Set(['components']))).toEqual(['src', 'docs', 'readme'])
  })

  it('has nothing to show for an item that is open and has no children', () => {
    expect(visibleValues(model, new Set(['docs']))).toEqual(['src', 'docs', 'readme'])
  })
})

describe('textOf', () => {
  const model = buildTreeModel(items)

  it('takes the text value, then a label that is a string, then nothing', () => {
    expect(textOf(model.nodes.get('readme'))).toBe('Readme')
    expect(textOf(model.nodes.get('index'))).toBe('index.ts')
    expect(textOf(buildTreeModel([{ value: 'x', label: <em>x</em> }]).nodes.get('x'))).toBe('')
    expect(textOf(undefined)).toBe('')
  })
})

describe('initialActive', () => {
  const marks = new Map<string, TreeMark>([['index', 'true'], ['docs', 'mixed']])

  it('is the first visible item that is selected, or else the first item', () => {
    expect(initialActive(['src', 'index', 'docs'], marks, 'single')).toBe('index')
    expect(initialActive(['src', 'docs'], marks, 'multiple')).toBe('src')
    expect(initialActive(['src', 'index'], marks, 'none')).toBe('src')
    expect(initialActive([], marks, 'single')).toBeUndefined()
  })
})

describe('resolveActive', () => {
  const model = buildTreeModel(items)
  const visible = new Map([['src', 0], ['components', 1], ['index', 2]])

  it('keeps an item that is visible', () => {
    expect(resolveActive('index', model, visible, () => 'fallback')).toBe('index')
  })

  it('goes up to the nearest ancestor that is visible when the item is hidden', () => {
    expect(resolveActive('card', model, visible, () => 'fallback')).toBe('components')
    expect(resolveActive('card', model, new Map([['src', 0]]), () => 'fallback')).toBe('src')
  })

  it('falls back to the first choice when the item is gone, or when nothing was active', () => {
    expect(resolveActive('gone', model, visible, () => 'fallback')).toBe('fallback')
    expect(resolveActive(undefined, model, visible, () => 'fallback')).toBe('fallback')
    expect(resolveActive('card', model, new Map(), () => undefined)).toBeUndefined()
  })
})
