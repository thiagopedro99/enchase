import { useTexts } from '../../site.ts'

import type { NovidadesTexts } from './texts/pt-BR.tsx'

export const useNovidadesTexts = () => useTexts<NovidadesTexts>()
