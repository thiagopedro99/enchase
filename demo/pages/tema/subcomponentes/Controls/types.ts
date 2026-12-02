import type { ThemeSet } from 'enchase/theme'
import type { Look } from '../../../landing/types.ts'

export interface ControlsProps {
  look: Look
  onLookChange: (look: Look) => void
  theme: ThemeSet
}
