import { Brand } from '../components/Brand'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MODULES } from '../modules/registry'
import type { ModuleDef } from '../modules/types'
import { useModuleState, useServerNow, type Updater } from '../sync/hooks'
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
import { NAV_ITEMS, Nav, useMenuPrefs } from '../components/Nav'
import { TeamsTab } from '../components/Teams'
import { ThemeTab } from '../components/ThemeTab'
import { AutomationsTab } from '../components/AutomationsTab'
import { StreamDeckTab } from '../components/StreamDeckTab'
import { LookControls } from '../components/LookControls'
import { ShortcutsHelp, useShortcuts, useToast } from '../components/Shortcuts'
import { useRunner } from '../components/useRunner'
import { startExecutor } from '../sync/executor'

const TAB_KEY = 'overlay:aba'
const REHEARSAL_KEY = 'overlay:ensaio'

function readLocal(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}
function writeLocal(key: string, v: string) {
  try {
    localStorage.setItem(key, v)
  } catch {
    /* sem armazenamento */
  }
}

/**
 * Controles de um overlay. No modo ensaio as mudanças ficam num rascunho só neste aparelho
 * e só vão para o OBS quando você aperta Publicar.
 */
function ModuleControl({ room, mod, rehearsal }: { room: string; mod: ModuleDef; rehearsal: boolean }) {
  const { state: live, update: liveUpdate, loaded } = useModuleState(room, mod)
  const now = useServerNow()
  const [draft, setDraft] = useState<object | null>(null)

  // saiu do modo ensaio com rascunho: descarta (o botão Publicar fica visível até lá)
  useEffect(() => {
    if (!rehearsal) setDraft(null)
  }, [rehearsal])

  const draftUpdate = useCallback<Updater<object>>(
    (next) => {
      setDraft((d) => {
        const base = d ?? live
        return typeof next === 'function' ? next(base) : { ...base, ...next }
      })
      return Promise.resolve()
    },
    [live],
  )

  if (!loaded) return <p className="muted">Carregando…</p>
  const editing = rehearsal && draft ? draft : live
  const update = rehearsal ? draftUpdate : liveUpdate

  return (
    <div className="mod-grid">
      <div className="mod-preview">
        <Preview mod={mod} state={editing} live={rehearsal && draft ? live : undefined} now={now} />
        {rehearsal && (
          <div className={`rehearsal-bar ${draft ? 'has-draft' : ''}`}>
            <span className="grow small">
              {draft ? 'Mudanças prontas, ainda fora do ar.' : 'Modo ensaio: o que você mudar aqui só vai ao ar quando publicar.'}
            </span>
            {draft && (
              <>
                <button className="btn" onClick={() => setDraft(null)}>Descartar</button>
                <button
                  className="btn primary"
                  onClick={() => {
                    navigator.vibrate?.(20)
                    liveUpdate(() => draft)
                    setDraft(null)
                  }}
                >
                  Publicar no ar
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="mod-ctl stack">
        <mod.Control state={editing} update={update} now={now} />
        <LookControls moduleId={mod.id} />
      </div>
    </div>
  )
}

/** Sem OBS na sala, nada do que se muda aqui chega na live: avisa bem visível. */
function NoObsNotice({ onLinks }: { onLinks: () => void }) {
  const { obs, loaded } = useRunner()
  const [late, setLate] = useState(false)
  // espera o OBS avisar que está conectado antes de reclamar
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 4000)
    return () => clearTimeout(t)
  }, [])
  if (!loaded || !late || obs > 0) return null
  return (
    <div className="notice">
      <b>Nenhum OBS está nesta sala agora</b>, então mostrar/esconder daqui não muda a live. Se o OBS está
      aberto, ele está usando o link de outra sala: copie o link em{' '}
      <button className="link" onClick={onLinks}>Links</button> e cole na fonte de navegador do OBS.
    </div>
  )
}

function ObsBadge() {
  const { obs } = useRunner()
  return (
    <span className={`badge ${obs > 0 ? 'ok' : ''}`} title="Fontes do OBS conectadas nesta sala">
      <Icon name="video" size={14} /> {obs > 0 ? `${obs} OBS` : 'sem OBS'}
    </span>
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
  const [tab, setTabState] = useState<string>(() => {
    const t = readLocal(TAB_KEY, 'botoes')
    return NAV_ITEMS.some((i) => i.id === t) ? t : 'botoes'
  })
  const setTab = useCallback((t: string) => {
    setTabState(t)
    writeLocal(TAB_KEY, t)
    window.scrollTo({ top: 0 })
  }, [])
  const [rehearsal, setRehearsal] = useState(() => readLocal(REHEARSAL_KEY, '0') === '1')
  const [help, setHelp] = useState(false)
  const menu = useMenuPrefs()
  const { toast, view: toastView } = useToast()
  const openHelp = useCallback(() => setHelp(true), [])
  const mode = getStore().mode

  // mantém a sala na URL e salva neste aparelho
  useEffect(() => {
    if (!room) return
    saveRoom(room)
    if (urlRoom !== room) navigate(`/?sala=${room}`, { replace: true })
  }, [room, urlRoom, navigate])

  // sem OBS aberto, o painel roda os comandos do Stream Deck e as automações
  useEffect(() => (room ? startExecutor(room, 'painel') : undefined), [room])

  useShortcuts(room ?? '', toast, openHelp)

  // vibração leve ao tocar em qualquer botão (celular)
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && (e.target as HTMLElement)?.closest?.('button:not(.qb):not(:disabled)')) navigator.vibrate?.(8)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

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
  const item = NAV_ITEMS.find((i) => i.id === tab)
  const toggleRehearsal = () => {
    const v = !rehearsal
    setRehearsal(v)
    writeLocal(REHEARSAL_KEY, v ? '1' : '0')
    toast(v ? 'Modo ensaio ligado' : 'Modo ensaio desligado')
  }

  return (
    <RoomContext.Provider value={{ room, modules: MODULES }}>
    <div className={`panel panel-app ${current ? 'is-module' : ''}`}>
      <header className="panel-header">
        <Brand />
        <div className="header-right">
          <button
            className={`chip rehearsal-chip ${rehearsal ? 'active' : ''}`}
            onClick={toggleRehearsal}
            aria-pressed={rehearsal}
            title="Preparar as mudanças antes de mostrar na live"
          >
            {rehearsal ? '● Ensaio' : 'Ensaio'}
          </button>
          <ObsBadge />
          <span className={`badge ${mode === 'firebase' ? 'ok' : 'warn'}`}>
            {mode === 'firebase' ? '● Online' : '● Modo local'}
          </span>
        </div>
      </header>

      {mode === 'local' && (
        <div className="notice">
          O Firebase ainda não foi configurado, então o painel só controla overlays abertos <b>neste mesmo
          navegador</b>. Configure o Firebase (veja o README) para controlar pelo celular.
        </div>
      )}

      <NoObsNotice onLinks={() => setTab('obs')} />

      <div className="panel-layout">
        <Nav tab={tab} setTab={setTab} menu={menu} />

        <main className="panel-body">
          {current && (
            <section className="card">
              <div className="card-head">
                <h2 className="title-icon"><Icon name={current.icon} /> {current.name}</h2>
                <a className="link" href={overlayUrl(room, current.id)} target="_blank" rel="noreferrer">
                  Ver overlay ↗
                </a>
              </div>
              <ModuleControl key={current.id} room={room} mod={current} rehearsal={rehearsal} />
            </section>
          )}

          {!current && item && tab !== 'obs' && (
            <section className="card">
              <h2 className="title-icon"><Icon name={item.icon} /> {item.id === 'botoes' ? 'Botões rápidos' : item.name}</h2>
              {tab === 'botoes' && <QuickPanel />}
              {tab === 'times' && <TeamsTab />}
              {tab === 'visual' && <ThemeTab />}
              {tab === 'automacoes' && <AutomationsTab />}
              {tab === 'streamdeck' && <StreamDeckTab />}
            </section>
          )}

          {tab === 'obs' && (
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
          {footer}
        </main>
      </div>
      {help && <ShortcutsHelp room={room} onClose={() => setHelp(false)} />}
      {toastView}
    </div>
    </RoomContext.Provider>
  )
}
