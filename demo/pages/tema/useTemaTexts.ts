import { useTexts } from '../../site.ts'

import type { TemaTexts } from './texts/pt-BR.tsx'

export const useTemaTexts = () => useTexts<TemaTexts>()
