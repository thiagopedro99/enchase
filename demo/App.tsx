import { ColorModeProvider, GlobalStyles, Loading, ToastProvider, UIProvider } from 'enchase'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { en as enLocale, ptBR as ptBRLocale } from 'enchase/locales'

import { placeOf } from './language.ts'
import { navigate, usePath, useSearch } from './router.ts'
import { themeOf } from './pages/landing/defaultData.ts'
import { lookOf } from './pages/tema/defaultData.ts'
import { SiteProvider } from './site.ts'
import { syncHead } from './head.ts'
import { screens } from './screens.ts'
import { siteOf } from './siteOf.ts'
import styles from './styles.module.css'

const locales = { 'pt-BR': ptBRLocale, en: enLocale }

const App = () => {
  const [look, setLook] = useState(() => lookOf(window.location.search))
  const theme = useMemo(() => themeOf(look), [look])
  const path = usePath()
  const search = useSearch()
  const { language, page } = useMemo(() => placeOf(path), [path])
  const Screen = screens[page][language]

  const site = useMemo(() => siteOf(language, page, search), [language, page, search])

  useEffect(() => {
    syncHead(site)
  }, [site])

  return (
    <ColorModeProvider theme={theme}>
      <GlobalStyles />
      <UIProvider locale={locales[language]} currentHref={path} navigate={navigate}>
        <ToastProvider>
          <SiteProvider value={site}>
            <Suspense fallback={<Loading className={styles.loading} text={site.texts.loading} />}>
              <Screen look={look} onLookChange={setLook} />
            </Suspense>
          </SiteProvider>
        </ToastProvider>
      </UIProvider>
    </ColorModeProvider>
  )
}

export default App
