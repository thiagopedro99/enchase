import { MoonIcon, SunIcon } from 'enchase/icons'

import type { ReactNode } from 'react'

export const modes: { value: 'light' | 'dark' | 'system'; icon?: ReactNode }[] = [
  { value: 'light', icon: <SunIcon size={16} /> },
  { value: 'dark', icon: <MoonIcon size={16} /> },
  { value: 'system' }
]

export const roles = ['primary', 'primary-container', 'secondary-container', 'surface-container-high', 'inverse-surface']
