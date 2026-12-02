import { ButtonLink } from 'enchase'

import { languageStorageKey } from '../../language.ts'
import { useSite } from '../../site.ts'

const remember = (language: string) => {
  try {
    window.localStorage.setItem(languageStorageKey, language)
  } catch {
    return
  }
}

const LanguageLink = () => {
  const { other } = useSite()

  return (
    <ButtonLink href={other.href} variant="ghost" size="sm" lang={other.language} hrefLang={other.language} onClick={() => remember(other.language)}>
      {other.name}
    </ButtonLink>
  )
}

export default LanguageLink
