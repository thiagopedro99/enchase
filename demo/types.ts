import type { Look } from './pages/landing/types.ts'

export interface PageProps {
  look: Look
  onLookChange: (look: Look) => void
}
