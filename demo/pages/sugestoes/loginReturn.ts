import { useCallback, useEffect, useState } from 'react'

import { languages, paths } from '../../language.ts'
import { useSite } from '../../site.ts'

import type { Language } from '../../language.ts'

export const returnKey = 'enchase-login-return'

export const returnLife = 10 * 60 * 1000

export const rememberReturn = (language: Language) => {
  try {
    window.sessionStorage.setItem(returnKey, JSON.stringify({ language, at: Date.now() }))
  } catch {
    return
  }
}

const forgetReturn = () => {
  try {
    window.sessionStorage.removeItem(returnKey)
  } catch {
    return
  }
}

const rememberedReturn = (): Language | null => {
  try {
    const { language, at }: { language?: unknown; at?: unknown } = JSON.parse(window.sessionStorage.getItem(returnKey) ?? 'null') ?? {}
    const known = languages.find((item) => item === language)

    return known && typeof at === 'number' && Date.now() - at < returnLife ? known : null
  } catch {
    return null
  }
}

export const useRememberReturn = () => {
  const { language } = useSite()

  return useCallback(() => rememberReturn(language), [language])
}

export const useLoginReturn = () => {
  const { language } = useSite()
  const [remembered] = useState(rememberedReturn)
  const leaving = remembered !== null && remembered !== language

  useEffect(() => {
    if (remembered === null) return

    forgetReturn()

    if (remembered === language) return

    window.history.replaceState(null, '', `${paths[remembered].suggestions}${window.location.search}${window.location.hash}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, [remembered, language])

  return leaving
}
