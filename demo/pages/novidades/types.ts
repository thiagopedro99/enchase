import type { CodeLanguage } from '../../components/CodeBlock/types.ts'
import type { releases } from './defaultData.ts'

export type GroupKind = 'novo' | 'mudou' | 'corrigido'

export interface ReleaseShape {
  version: string
  previous: string
  date: string
  behavior: boolean
  groups: readonly GroupKind[]
  blocks?: readonly CodeLanguage[]
}

export interface ReleaseBlockTexts {
  label: string
  code: string
}

export interface ReleaseTexts {
  title: string
  summary: string
  groups: Partial<Record<GroupKind, string[]>>
  migration?: { text: string; blocks: ReleaseBlockTexts[] }
}

type BlocksOf<Blocks extends readonly CodeLanguage[]> = { -readonly [Index in keyof Blocks]: ReleaseBlockTexts }

export type ReleaseTextsOf<Shape extends ReleaseShape> = {
  title: string
  summary: string
  groups: { [Kind in Shape['groups'][number]]: string[] }
} & (Shape extends { blocks: infer Blocks extends readonly CodeLanguage[] } ? { migration: { text: string; blocks: BlocksOf<Blocks> } } : { migration?: never })

export type ReleasesTexts = { [Shape in (typeof releases)[number] as Shape['version']]: ReleaseTextsOf<Shape> }

export interface ReleaseGroup {
  kind: GroupKind
  items: string[]
}

export interface ReleaseBlock {
  label: string
  language: CodeLanguage
  code: string
}

export interface ReleaseMigration {
  text: string
  blocks: ReleaseBlock[]
}

export interface ReleaseNote {
  version: string
  previous: string
  date: string
  shortDate: string
  title: string
  summary: string
  behavior: boolean
  groups: ReleaseGroup[]
  migration?: ReleaseMigration
}
