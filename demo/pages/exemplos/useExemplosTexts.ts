import { useTexts } from '../../site.ts'

import type { ExemplosTexts } from './texts/pt-BR.tsx'

export const useExemplosTexts = () => useTexts<ExemplosTexts>()
