import './pwa'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles/panel.css'
import './styles/overlay.css'
import './styles/overlay-modules.css'
import './styles/panel-extra.css'
import './styles/overlay-themes.css'
import './styles/panel-v3.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Registra o service worker (necessário para instalar como app). Não roda no `npm run dev`.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('[overlay] SW', err))
  })
}
