import type { CodeLanguage } from '../../components/CodeBlock/types.ts'
import type { ShapePreset } from 'enchase/theme'
import type { RevealOrigin } from './reveal.ts'

export type LookStyle = 'enchase' | 'material2' | 'material3' | 'shadcn' | 'workbench'

export type LookShape = ShapePreset | 'auto'

export type LookFont = 'auto' | 'system' | 'serif'

export type BrandId = 'style' | 'green' | 'crimson' | 'amber' | 'violet'

export interface Look {
  style: LookStyle
  brand: string
  shape: LookShape
  font: LookFont
  compact: boolean
}

export type LookChange = (look: Look, origin?: RevealOrigin) => void

export interface LandingProps {
  look: Look
  onLookChange: (look: Look) => void
}

export interface StepText {
  id: 'install' | 'provide' | 'use'
  title: string
  text: string
  blocks: { label: string; language: CodeLanguage; code: string }[]
}
