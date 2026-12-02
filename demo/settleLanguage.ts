import { defaultLanguage, knownPlaceOf, languageStorageKey, paths, preferredLanguage, untranslated } from './language.ts'

const stored = () => {
  try {
    return window.localStorage.getItem(languageStorageKey)
  } catch {
    return null
  }
}

export const settleLanguage = () => {
  const place = knownPlaceOf(window.location.pathname)

  if (!place || place.language !== defaultLanguage || stored()) return

  const wanted = preferredLanguage(window.navigator.languages ?? [window.navigator.language])

  if (wanted === defaultLanguage || untranslated[wanted].includes(place.page)) return

  window.history.replaceState(null, '', `${paths[wanted][place.page]}${window.location.search}${window.location.hash}`)
}
