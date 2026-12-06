import { Brand } from '../components/Brand'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MODULES } from '../modules/registry'
import type { ModuleDef } from '../modules/types'
import { useModuleState, useServerNow } from '../sync/hooks'
import { generateRoomId, getSavedRoom, isValidRoomId, overlayUrl, panelUrl, saveRoom } from '../sync/room'
import { getStore } from '../sync/store'
import { CopyField, QrCode } from '../components/ui'
import { Icon } from '../components/Icon'
import { Preview } from '../components/Preview'
import { QuickPanel } from '../components/QuickPanel'
import { RoomContext } from '../sync/RoomContext'
import { InstallAppButton } from '../components/InstallApp'
import { ConnectRoom } from '../components/ConnectRoom'
import { isStandalone } from '../pwa'

const OBS_TAB = 'obs'
const QUICK_TAB = 'botoes'

function ModuleControl({ room, mod }: { room: string; mod: ModuleDef }) {
  const { state, update, loaded } = useModuleState(room, mod)
  const now = useServerNow()
  if (!loaded) return <p className="muted">Carregando…</p>
  return (
    <>
      <Preview mod={mod} state={state} now={now} />
      <mod.Control state={state} update={update} now={now} />
    </>
  )
}

export function PanelPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const urlRoom = params.get('sala')
  // No app instalado do iPhone o armazenamento é separado do Safari: em vez de criar
  // uma sala nova sem querer, pedimos o link da sala.
  const room = useMemo(
    () =>
      isValidRoomId(urlRoom) ? urlRoom : getSavedRoom() ?? (isStandalone() ? null : generateRoomId()),
    [urlRoom],
  )
  const [tab, setTab] = useState<string>(MODULES[0].id)
  const mode = getStore().mode

  // mantém a sala na URL e salva neste aparelho
  useEffect(() => {
    if (!room) return
    saveRoom(room)
    if (urlRoom !== room) navigate(`/?sala=${room}`, { replace: true })
  }, [room, urlRoom, navigate])

  const footer = (
    <footer className="panel-footer">
      <InstallAppButton />
    </footer>
  )

  if (!room) {
    return (
      <div className="panel">
        <header className="panel-header"><Brand /></header>
        <ConnectRoom
          onConnect={(r) => navigate(`/?sala=${r}`, { replace: true })}
          onNew={() => navigate(`/?sala=${generateRoomId()}`, { replace: true })}
        />
        {footer}
      </div>
    )
  }

  const current = MODULES.find((m) => m.id === tab)

  return (
    <div className="panel">
      <header className="panel-header">
        <Brand />
        <span className={`badge ${mode === 'firebase' ? 'ok' : 'warn'}`}>
          {mode === 'firebase' ? '● Online' : '● Modo local'}
        </span>
      </header>

      {mode === 'local' && (
        <div className="notice">
          O Firebase ainda não foi configurado, então o painel só controla overlays abertos <b>neste mesmo
          navegador</b>. Configure o Firebase (veja o README) para controlar pelo celular.
        </div>
      )}

      <nav className="tabs" aria-label="Overlays">
        <button className={tab === QUICK_TAB ? 'active' : ''} onClick={() => setTab(QUICK_TAB)}>
          <Icon name="grid" className="tab-icon" />
          Botões
        </button>
        {MODULES.map((m) => (
          <button key={m.id} className={tab === m.id ? 'active' : ''} onClick={() => setTab(m.id)}>
            <Icon name={m.icon} className="tab-icon" />
            {m.name}
          </button>
        ))}
        <button className={tab === OBS_TAB ? 'active' : ''} onClick={() => setTab(OBS_TAB)}>
          <Icon name="link" className="tab-icon" />
          Links
        </button>
      </nav>

      <RoomContext.Provider value={{ room, modules: MODULES }}>
      <main className="panel-body">
        {current && (
          <section className="card">
            <div className="card-head">
              <h2 className="title-icon"><Icon name={current.icon} /> {current.name}</h2>
              <a className="link" href={overlayUrl(room, current.id)} target="_blank" rel="noreferrer">
                Ver overlay ↗
              </a>
            </div>
            <ModuleControl key={current.id} room={room} mod={current} />
          </section>
        )}

        {tab === QUICK_TAB && (
          <section className="card">
            <h2 className="title-icon"><Icon name="grid" /> Botões rápidos</h2>
            <QuickPanel />
          </section>
        )}

        {tab === OBS_TAB && (
          <>
            <section className="card card-highlight">
              <h2 className="title-icon"><Icon name="video" /> Uma fonte só no OBS (recomendado)</h2>
              <p className="muted">
                Este link mostra <b>todos os overlays juntos</b>. Adicione só ele no OBS e ligue/desligue cada
                overlay aqui no painel (PC ou celular). Overlay oculto não aparece na live.
              </p>
              <CopyField value={overlayUrl(room, 'tudo')} />
              <ol className="steps">
                <li>No OBS: <b>Fontes → + → Navegador</b>.</li>
                <li>Cole o link, largura <b>1920</b> e altura <b>1080</b>.</li>
                <li>Deixe essa fonte <b>por cima</b> das outras (câmera, jogo).</li>
              </ol>
            </section>

            <section className="card">
              <h2 className="title-icon"><Icon name="phone" /> Controlar pelo celular</h2>
              <p className="muted">Escaneie com a câmera do celular ou abra este link:</p>
              <div className="qr-wrap"><QrCode value={panelUrl(room)} /></div>
              <CopyField value={panelUrl(room)} />
            </section>

            <section className="card">
              <details className="more-links">
                <summary className="title-icon"><Icon name="link" /> Links separados (opcional)</summary>
                <p className="muted">
                  Só se quiser um overlay em uma cena específica ou em outra ordem de camadas no OBS.
                </p>
                <div className="stack">
                  {MODULES.map((m) => (
                    <CopyField key={m.id} label={m.name} value={overlayUrl(room, m.id)} />
                  ))}
                </div>
              </details>
            </section>

            <section className="card">
              <h2 className="title-icon"><Icon name="key" /> Sua sala</h2>
              <p className="muted">
                O código da sala funciona como senha: quem tiver o link do painel consegue mexer nos seus
                overlays. Não mostre o link na live.
              </p>
              <code className="mono room-code">{room}</code>
              <button
                className="btn danger"
                onClick={() => {
                  if (confirm('Criar uma sala nova? Os links atuais no OBS vão parar de funcionar.')) {
                    navigate(`/?sala=${generateRoomId()}`, { replace: true })
                  }
                }}
              >
                Gerar sala nova
              </button>
            </section>
          </>
        )}
      </main>
      </RoomContext.Provider>
      {footer}
    </div>
  )
}
