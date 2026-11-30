import type { TableRowKey } from './types.ts'

export const expandedKeysToggled = (keys: TableRowKey[], key: TableRowKey) => (keys.includes(key) ? keys.filter((expanded) => expanded !== key) : [...keys, key])
