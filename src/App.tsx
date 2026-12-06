import { HashRouter, Route, Routes } from 'react-router-dom'
import { PanelPage } from './pages/PanelPage'
import { OverlayPage } from './pages/OverlayPage'
import { ActionPage } from './pages/ActionPage'

// HashRouter (#/...) evita erros 404 no GitHub Pages
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/overlay/:id" element={<OverlayPage />} />
        <Route path="/acao/:id" element={<ActionPage />} />
        <Route path="*" element={<PanelPage />} />
      </Routes>
    </HashRouter>
  )
}
