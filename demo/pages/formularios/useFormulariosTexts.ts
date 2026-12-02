import { useTexts } from '../../site.ts'

import type { FormulariosTexts } from './texts/pt-BR.tsx'

export const useFormulariosTexts = () => useTexts<FormulariosTexts>()
