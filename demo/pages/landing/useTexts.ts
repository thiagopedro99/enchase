import { useTexts } from '../../site.ts'

import type { ShowcaseTexts } from './texts/showcase.pt-BR.ts'
import type { LandingTexts } from './texts/pt-BR.tsx'
import type { LookTexts } from './texts/look.pt-BR.ts'

export const useLandingTexts = () => useTexts<LandingTexts>()

export const useShowcaseTexts = () => useTexts<{ showcase: ShowcaseTexts }>().showcase

export const useLookTexts = () => useTexts<{ look: LookTexts }>().look
