import type { ColorTokens } from 'enchase/theme'
import type { Look } from '../landing/types.ts'

export interface TemaProps {
  look: Look
  onLookChange: (look: Look) => void
}

export type PairId = 'text' | 'secondary' | 'link' | 'primary' | 'secondaryColor' | 'error' | 'border'

export interface FeaturedPair {
  id: PairId
  minimum: number
  pick: (colors: ColorTokens) => [string, string]
}

export interface ContrastRow {
  id: PairId
  foreground: string
  background: string
  ratio: number
  minimum: number
  passed: boolean
}
