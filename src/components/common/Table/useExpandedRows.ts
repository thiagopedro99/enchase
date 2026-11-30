import { useMemo } from 'react'

import { expandedKeysToggled } from './expandedRows.ts'
import { useControllableState } from '@hooks/useControllableState.ts'

import type { TableRowKey } from './types.ts'

export const useExpandedRows = (expandedKeys: TableRowKey[] | undefined, defaultExpandedKeys: TableRowKey[] | undefined, onExpandedKeysChange: ((keys: TableRowKey[]) => void) | undefined) => {
  const [expanded, setExpanded] = useControllableState(expandedKeys, defaultExpandedKeys ?? [], onExpandedKeysChange)
  const open = useMemo(() => new Set(expanded), [expanded])

  return { isOpen: (key: TableRowKey) => open.has(key), toggle: (key: TableRowKey) => setExpanded((previous) => expandedKeysToggled(previous, key)) }
}
