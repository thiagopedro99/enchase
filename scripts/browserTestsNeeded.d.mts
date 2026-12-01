export type BrowserTestsDecision = { run: boolean; reason: string }

export const isReleaseFile: (file: string) => boolean

export const withoutVersion: (manifest: Record<string, unknown>) => Record<string, unknown>

export const sameButVersion: (before: string | undefined, after: string | undefined) => boolean

export const decideBrowserTests: (input: { event: string; ref: string; parents: string[]; files: string[]; manifestsSame: boolean; parentPassed: boolean }) => BrowserTestsDecision
