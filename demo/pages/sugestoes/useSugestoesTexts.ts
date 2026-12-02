import { useTexts } from '../../site.ts'

import type { SugestoesTexts } from './texts/pt-BR.tsx'

export const useSugestoesTexts = () => useTexts<SugestoesTexts>()
