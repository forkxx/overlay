import { Fragment, useEffect, useRef, useState } from 'react'
import type { ModuleDef } from '../modules/types'
import { useModuleState } from '../sync/hooks'
import { useRoom } from '../sync/RoomContext'
import { Icon } from './Icon'
import { Appear, lookOf, themeClass, useAppearance, type Appearance } from '../appearance'

const KEY = 'overlay:preview'

function readPref(): { open: boolean; all: boolean } {
  try {
    return { open: true, all: false, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { open: true, all: false }
  }
}

function OneOverlay({ room, mod, now, appearance }: { room: string; mod: ModuleDef; now: () => number; appearance: Appearance }) {
  const { state, loaded } = useModuleState(room, mod)
  if (!loaded) return null
  return (
    <Appear id={mod.id} look={lookOf(appearance, mod.id)} state={state}>
      <mod.Overlay state={state} now={now} />
    </Appear>
  )
}

/**
 * Miniatura 16:9 do overlay, desenhada com o mesmo componente que vai para o OBS.
 * Se o overlay está oculto, aparece apagado para você conferir antes de mostrar.
 */
export function Preview<T extends object>({
  mod,
  state: draftOrLive,
  live,
  now,
}: {
  mod: ModuleDef<T>
  state: T
  /** modo ensaio: o que está no ar agora (state é o rascunho) */
  live?: T
  now: () => number
}) {
  const { room, modules } = useRoom()
  const { appearance } = useAppearance(room)
  const [showLive, setShowLive] = useState(false)
  const state = live && showLive ? live : draftOrLive
  const look = lookOf(appearance, mod.id)
  const one = (st: T) => (
    <Appear id={mod.id} look={look} state={st}>
      <mod.Overlay state={st} now={now} />
    </Appear>
  )
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)
  const [pref, setPref] = useState(readPref)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(pref))
    } catch {
      /* sem armazenamento: tudo bem */
    }
  }, [pref])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 1920))
    ro.observe(el)
    return () => ro.disconnect()
  }, [pref.open])

  const s = state as { visible?: boolean }
  const hasVisible = typeof s.visible === 'boolean'
  const hidden = hasVisible && !s.visible
  const status = live
    ? showLive
      ? 'No ar agora'
      : 'Próximo (rascunho)'
    : !hasVisible
      ? 'Dispara pelo botão'
      : hidden
        ? 'Oculto'
        : 'No ar'

  return (
    <div className="pv">
      <div className="pv-bar">
        <span className={`pv-status ${live && !showLive ? 'is-draft' : hidden ? '' : hasVisible ? 'is-live' : ''}`}>{status}</span>
        <span className="grow" />
        {live && pref.open && (
          <button className={`chip ${showLive ? 'active' : ''}`} onClick={() => setShowLive((v) => !v)}>
            {showLive ? 'Ver próximo' : 'Ver o que está no ar'}
          </button>
        )}
        {pref.open && (
          <button className={`chip ${pref.all ? 'active' : ''}`} onClick={() => setPref((p) => ({ ...p, all: !p.all }))}>
            {pref.all ? 'Todos juntos' : 'Só este'}
          </button>
        )}
        <button className="chip" onClick={() => setPref((p) => ({ ...p, open: !p.open }))} aria-expanded={pref.open}>
          <Icon name={pref.open ? 'eyeOff' : 'eye'} size={14} /> {pref.open ? 'Esconder prévia' : 'Ver prévia'}
        </button>
      </div>
      {pref.open && (
        <div className="pv-box" ref={box}>
          <div className={`ov-stage pv-stage ${themeClass(appearance.theme)}`} style={{ transform: `scale(${scale})` }}>
            {pref.all ? (
              modules.map((m) =>
                m.id === mod.id ? (
                  <Fragment key={m.id}>{one(state)}</Fragment>
                ) : (
                  <OneOverlay key={m.id} room={room} mod={m} now={now} appearance={appearance} />
                ),
              )
            ) : hidden ? (
              <div className="pv-ghost">{one({ ...state, visible: true })}</div>
            ) : (
              one(state)
            )}
          </div>
          {hidden && !pref.all && <span className="pv-note">Prévia apagada: na live não aparece até você mostrar</span>}
        </div>
      )}
    </div>
  )
}
