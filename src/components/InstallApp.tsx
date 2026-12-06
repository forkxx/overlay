import { useEffect, useState } from 'react'
import {
  clearInstallPrompt,
  getInstallPrompt,
  isIOS,
  isStandalone,
  onInstallPromptChange,
} from '../pwa'

/** Botão do rodapé: instala direto (Android/PC) ou mostra o passo a passo (iPhone). */
export function InstallAppButton() {
  const [, force] = useState(0)
  const [help, setHelp] = useState(false)
  useEffect(() => onInstallPromptChange(() => force((n) => n + 1)), [])

  if (isStandalone()) return <span className="muted small">📲 Rodando como app</span>

  const install = async () => {
    const prompt = getInstallPrompt()
    if (!prompt) return setHelp(true)
    await prompt.prompt()
    await prompt.userChoice.catch(() => null)
    clearInstallPrompt()
  }

  return (
    <>
      <button className="btn primary install-btn" onClick={install}>
        📲 Instalar app no celular
      </button>
      {help && <InstallHelp onClose={() => setHelp(false)} />}
    </>
  )
}

function InstallHelp({ onClose }: { onClose: () => void }) {
  const ios = isIOS()
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal onClick={(e) => e.stopPropagation()}>
        <h2>📲 Instalar como app</h2>
        {ios ? (
          <ol className="steps">
            <li>Abra este site no <b>Safari</b>.</li>
            <li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima, na barra do Safari).</li>
            <li>Role e toque em <b>Adicionar à Tela de Início</b>.</li>
            <li>Toque em <b>Adicionar</b>. O ícone aparece na tela do celular.</li>
          </ol>
        ) : (
          <ol className="steps">
            <li>Abra este site no <b>Chrome</b>.</li>
            <li>Toque no menu <span className="kbd">⋮</span> no canto de cima.</li>
            <li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li>
            <li>Confirme. O ícone aparece na tela do celular.</li>
          </ol>
        )}
        <p className="muted">
          Abra o painel no celular pelo QR code (aba Links) <b>antes</b> de instalar, para o app já abrir na sua sala.
        </p>
        <button className="btn" onClick={onClose}>Entendi</button>
      </div>
    </div>
  )
}
