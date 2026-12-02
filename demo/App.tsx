import { ColorModeProvider, GlobalStyles, ToastProvider, UIProvider } from 'enchase'
import { useMemo, useState } from 'react'
import { ptBR } from 'enchase/locales'

import { themeOf } from './pages/landing/defaultData.ts'
import { lookOf } from './pages/tema/defaultData.ts'
import Sugestoes from './pages/sugestoes/index.tsx'
import Formularios from './pages/formularios/index.tsx'
import Exemplos from './pages/exemplos/index.tsx'
import Novidades from './pages/novidades/index.tsx'
import Landing from './pages/landing/index.tsx'
import Tema from './pages/tema/index.tsx'
import { navigate, usePath } from './router.ts'
import { routes } from './defaultData.ts'

const App = () => {
  const [look, setLook] = useState(() => lookOf(window.location.search))
  const theme = useMemo(() => themeOf(look), [look])
  const path = usePath()

  return (
    <ColorModeProvider theme={theme}>
      <GlobalStyles />
      <UIProvider locale={ptBR} currentHref={path} navigate={navigate}>
        <ToastProvider>
          {path === routes.examples && <Exemplos look={look} onLookChange={setLook} />}
          {path === routes.theme && <Tema look={look} onLookChange={setLook} />}
          {path === routes.forms && <Formularios />}
          {path === routes.news && <Novidades />}
          {path === routes.suggestions && <Sugestoes />}
          {path !== routes.examples && path !== routes.theme && path !== routes.forms && path !== routes.news && path !== routes.suggestions && <Landing look={look} onLookChange={setLook} />}
        </ToastProvider>
      </UIProvider>
    </ColorModeProvider>
  )
}

export default App
