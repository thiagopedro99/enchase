import { describe, expect, it } from 'vitest'

import { arrangeOptions, sectionsOf } from '@components/common/Combobox/groupOptions.ts'
import { visibleOptions } from '@components/common/Combobox/filterOptions.ts'

const options = [
  { value: 'a1', label: 'A1', group: 'A' },
  { value: 'b1', label: 'B1', group: 'B' },
  { value: 'n1', label: 'N1' },
  { value: 'a2', label: 'A2', group: 'A' },
  { value: 'n2', label: 'N2', group: '' }
]

describe('arrangeOptions', () => {
  it('returns the very same list when no option has a group', () => {
    const plain = [
      { value: 'x', label: 'X' },
      { value: 'y', label: 'Y', group: '' }
    ]

    expect(arrangeOptions(plain)).toBe(plain)
  })

  it('puts the options without a group first and then each group in the order of its first option, keeping the order inside each', () => {
    expect(arrangeOptions(options).map((option) => option.value)).toEqual(['n1', 'n2', 'a1', 'a2', 'b1'])
  })

  it('does not change the list it is given', () => {
    const before = options.map((option) => option.value)

    arrangeOptions(options)

    expect(options.map((option) => option.value)).toEqual(before)
  })
})

describe('sectionsOf', () => {
  it('is one section without a group for a list with no group', () => {
    expect(sectionsOf([{ value: 'x', label: 'X' }, { value: 'y', label: 'Y' }])).toEqual([
      {
        group: undefined,
        items: [
          { option: { value: 'x', label: 'X' }, index: 0 },
          { option: { value: 'y', label: 'Y' }, index: 1 }
        ]
      }
    ])
  })

  it('splits an arranged list into the ungrouped options and one section per group, with the position of each option in the whole list', () => {
    const sections = sectionsOf(arrangeOptions(options))

    expect(sections.map(({ group, items }) => [group, items.map(({ index }) => index)])).toEqual([
      [undefined, [0, 1]],
      ['A', [2, 3]],
      ['B', [4]]
    ])
  })

  it('is empty for no options', () => {
    expect(sectionsOf([])).toEqual([])
  })
})

describe('visibleOptions with groups', () => {
  it('keeps the order of the arranged list and drops what the filter rejects', () => {
    const arranged = arrangeOptions(options)

    expect(visibleOptions(arranged, '2', undefined).map((option) => option.value)).toEqual(['n2', 'a2'])
    expect(visibleOptions(arranged, '2', false)).toBe(arranged)
  })
})
