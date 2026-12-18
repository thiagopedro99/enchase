export type ParsedVersion = { core: number[]; prerelease: string[] }

export type ReleaseAction = 'publish' | 'tag' | 'skip' | 'fail'

export type ReleaseDecision = { action: ReleaseAction; tag: 'latest' | 'next'; reason: string }

export const parseVersion: (value: string) => ParsedVersion

export const compareVersions: (first: string, second: string) => number

export const distTag: (version: string) => 'latest' | 'next'

export const decideRelease: (input: { version: string; published: string[]; tagExists: boolean }) => ReleaseDecision

export const extractSection: (markdown: string, version: string) => string

export const syncLockVersion: (lock: Record<string, unknown>, version: string) => Record<string, unknown>

export type ReleaseNotes = { file: unknown; changelog: string }

export type ReleaseOutputs = { action: ReleaseAction; version: string; tag: 'latest' | 'next'; prerelease: string; reason: string }

export const assessRelease: (input: { version: string; published: string[]; tagExists: boolean; readNotes: () => ReleaseNotes }) => { decision: ReleaseDecision; outputs: ReleaseOutputs; errors: string[]; warnings: string[]; failed: boolean }
