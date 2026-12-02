import { otherLanguage, paths, untranslated } from './language.ts'
import { ptBR } from './texts/pt-BR.ts'
import { en } from './texts/en.ts'

import type { Language, PageName } from './language.ts'
import type { Site } from './site.ts'

const texts = { 'pt-BR': ptBR, en }

export const siteOf = (language: Language, page: PageName, search = ''): Site => {
  const other = otherLanguage(language)

  return {
    language,
    page,
    texts: texts[language],
    paths: paths[language],
    translated: !untranslated[language].includes(page),
    other: { language: other, name: texts[other].name, href: `${paths[other][page]}${search}` }
  }
}
