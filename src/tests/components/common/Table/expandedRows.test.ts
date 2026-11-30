import { describe, expect, it } from 'vitest'

import { expandedKeysToggled } from '@components/common/Table/expandedRows.ts'

describe('expandedKeysToggled', () => {
  it('adds a key at the end and takes it out again', () => {
    expect(expandedKeysToggled(['a'], 'b')).toEqual(['a', 'b'])
    expect(expandedKeysToggled(['a', 'b', 'c'], 'b')).toEqual(['a', 'c'])
  })

  it('keeps a number and its text apart, and does not change the list it is given', () => {
    const keys = [1, 'a']

    expect(expandedKeysToggled(keys, '1')).toEqual([1, 'a', '1'])
    expect(expandedKeysToggled(keys, 1)).toEqual(['a'])
    expect(keys).toEqual([1, 'a'])
  })
})

