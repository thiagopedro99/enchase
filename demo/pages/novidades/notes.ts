import { longDate, shortDate } from './dates.ts'

import type { ReleaseNote, ReleaseShape, ReleaseTexts } from './types.ts'
import type { Language } from '../../language.ts'

export const noteOf = ({ version, previous, date, behavior, groups, blocks = [] }: ReleaseShape, texts: ReleaseTexts, language: Language): ReleaseNote => ({
  version,
  previous,
  behavior,
  date: longDate(date, language),
  shortDate: shortDate(date, language),
  title: texts.title,
  summary: texts.summary,
  groups: groups.map((kind) => ({ kind, items: texts.groups[kind] ?? [] })),
  ...(texts.migration ? { migration: { text: texts.migration.text, blocks: texts.migration.blocks.map((block, index) => ({ ...block, language: blocks[index] ?? 'tsx' })) } } : {})
})
