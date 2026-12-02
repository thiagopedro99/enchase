import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import { StrictMode } from 'react'

import { settleLanguage } from './settleLanguage.ts'
import App from './App.tsx'

settleLanguage()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)