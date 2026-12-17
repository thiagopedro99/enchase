import type { GroupKind, ReleaseShape } from './types.ts'

export const groupVariants: Record<GroupKind, 'success' | 'warning' | 'info'> = {
  novo: 'success',
  mudou: 'warning',
  corrigido: 'info'
}

export const anchorOf = (version: string) => `v-${version.replace(/\./g, '-')}`

export const releases = [
  { version: '0.40.0', previous: '0.39.0', date: '2026-12-17', behavior: true, groups: ['novo', 'mudou', 'corrigido'], blocks: ['tsx', 'css'] },
  { version: '0.39.0', previous: '0.38.0', date: '2026-12-17', behavior: true, groups: ['novo', 'mudou'], blocks: ['tsx', 'css'] },
  { version: '0.38.0', previous: '0.37.0', date: '2026-12-16', behavior: true, groups: ['novo', 'mudou', 'corrigido'], blocks: ['css', 'tsx'] },
  { version: '0.37.0', previous: '0.36.0', date: '2026-12-04', behavior: true, groups: ['mudou'], blocks: ['tsx'] },
  { version: '0.36.0', previous: '0.35.0', date: '2026-12-03', behavior: true, groups: ['novo', 'mudou', 'corrigido'], blocks: ['tsx', 'tsx'] },
  { version: '0.35.0', previous: '0.34.0', date: '2026-12-02', behavior: true, groups: ['novo', 'mudou'], blocks: ['tsx', 'tsx'] },
  { version: '0.34.0', previous: '0.33.0', date: '2026-12-01', behavior: false, groups: ['novo'], blocks: ['tsx', 'tsx'] },
  { version: '0.33.0', previous: '0.32.0', date: '2026-12-01', behavior: true, groups: ['novo', 'mudou'], blocks: ['tsx', 'tsx'] },
  { version: '0.32.0', previous: '0.31.0', date: '2026-11-30', behavior: false, groups: ['novo'], blocks: ['tsx', 'tsx'] },
  { version: '0.31.0', previous: '0.30.0', date: '2026-11-30', behavior: false, groups: ['novo'], blocks: ['tsx', 'tsx'] },
  { version: '0.30.0', previous: '0.29.0', date: '2026-11-30', behavior: true, groups: ['novo', 'mudou', 'corrigido'], blocks: ['tsx', 'tsx'] },
  { version: '0.29.0', previous: '0.28.0', date: '2026-11-27', behavior: true, groups: ['mudou', 'corrigido'], blocks: ['css', 'css'] },
  { version: '0.28.0', previous: '0.27.0', date: '2026-11-27', behavior: true, groups: ['mudou', 'novo'], blocks: ['tsx', 'tsx'] },
  { version: '0.27.0', previous: '0.26.0', date: '2026-11-26', behavior: false, groups: ['novo'], blocks: ['tsx'] },
  { version: '0.26.0', previous: '0.25.1', date: '2026-11-25', behavior: false, groups: ['novo'], blocks: ['tsx'] },
  { version: '0.25.1', previous: '0.25.0', date: '2026-11-25', behavior: true, groups: ['corrigido'], blocks: ['tsx'] },
  { version: '0.25.0', previous: '0.24.0', date: '2026-11-24', behavior: true, groups: ['novo', 'mudou'], blocks: ['tsx'] },
  { version: '0.24.0', previous: '0.23.0', date: '2026-11-24', behavior: true, groups: ['novo', 'mudou', 'corrigido'], blocks: ['tsx'] },
  { version: '0.23.0', previous: '0.22.0', date: '2026-11-12', behavior: true, groups: ['novo', 'mudou'], blocks: ['css', 'css'] },
  { version: '0.22.0', previous: '0.21.1', date: '2026-11-06', behavior: false, groups: ['novo'], blocks: ['tsx'] },
  { version: '0.21.1', previous: '0.21.0', date: '2026-11-06', behavior: false, groups: ['corrigido'] },
  { version: '0.21.0', previous: '0.20.0', date: '2026-11-06', behavior: false, groups: ['novo', 'corrigido'] },
  { version: '0.20.0', previous: '0.19.1', date: '2026-11-05', behavior: false, groups: ['novo', 'mudou'], blocks: ['tsx', 'tsx'] }
] as const satisfies readonly ReleaseShape[]

export const currentVersion: string = releases[0]?.version ?? ''

export const oldestVersion: string = releases[releases.length - 1]?.version ?? ''
