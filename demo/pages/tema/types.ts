import type { ColorTokens } from 'enchase/theme'
import type { Look } from '../landing/types.ts'

export interface TemaProps {
  look: Look
  onLookChange: (look: Look) => void
}

export interface FeaturedPair {
  title: string
  minimum: number
  pick: (colors: ColorTokens) => [string, string]
}

export interface ContrastRow {
  title: string
  foreground: string
  background: string
  ratio: number
  minimum: number
  passed: boolean
}
