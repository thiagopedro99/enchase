import { ChartIcon, FolderIcon, HomeIcon, SettingsIcon, UsersIcon } from '../../icons.tsx'

export const product = 'Atlas'

export const navigation = [
  { id: 'overview', icon: <HomeIcon size={18} />, current: true },
  { id: 'projects', icon: <FolderIcon size={18} />, current: false },
  { id: 'team', icon: <UsersIcon size={18} />, current: false },
  { id: 'reports', icon: <ChartIcon size={18} />, current: false },
  { id: 'settings', icon: <SettingsIcon size={18} />, current: false }
] as const

export const trail = [{ value: 'projects', href: '#' }, { value: 'atlas', href: '#' }, { value: 'overview' }] as const

export const team = ['Ana Ribeiro', 'Caio Lima', 'Bia Santos']

export const accountName = 'Ana Ribeiro'
