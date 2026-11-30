import { useState } from 'react'

import { expandedKeysToggled } from './expandedRows.ts'

import type { TableRowKey } from './types.ts'

export const useExpandedRows = (expandedKeys: TableRowKey[] | undefined, defaultExpandedKeys: TableRowKey[] | undefined, onExpandedKeysChange: ((keys: TableRowKey[]) => void) | undefined) => {
  const [own, setOwn] = useState(defaultExpandedKeys ?? [])
  const keys = expandedKeys ?? own

  const toggle = (key: TableRowKey) => {
    const next = expandedKeysToggled(keys, key)

    if (expandedKeys === undefined) setOwn(next)

    onExpandedKeysChange?.(next)
  }

  return { isOpen: (key: TableRowKey) => keys.includes(key), toggle }
}
