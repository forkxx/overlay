import { useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { getModule, MODULES } from '../modules/registry'
import type { ModuleDef } from '../modules/types'
import { useModuleState, useServerNow } from '../sync/hooks'
import { isValidRoomId } from '../sync/room'
import { RoomContext } from '../sync/RoomContext'
import { startExecutor } from '../sync/executor'
import { Appear, lookOf, parseSizeParam, themeClass, useAppearance, type Appearance } from '../appearance'

function ModuleOverlay({
  room,
  mod,
  appearance,
  size,
}: {
  room: string
  mod: ModuleDef
  appearance: Appearance
  size?: number
}) {
  const { state, loaded } = useModuleState(room, mod)
  const now = useServerNow()
  if (!loaded) return null
  const look = lookOf(appearance, mod.id)
  return (
    <Appear id={mod.id} look={size ? { ...look, scale: size } : look} state={state}>
      <mod.Overlay state={state} now={now} />
    </Appear>
  )
}

/** Página carregada no OBS (Browser Source). Fundo transparente. */
export function OverlayPage() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const room = params.get('sala')
  const valid = isValidRoomId(room)
  const { appearance } = useAppearance(valid ? room : '')

  useEffect(() => {
    document.documentElement.classList.add('overlay-mode')
    return () => document.documentElement.classList.remove('overlay-mode')
  }, [])

  // o OBS fica aberto a live toda: ele roda os comandos do Stream Deck e as automações
  useEffect(() => (valid ? startExecutor(room, 'obs') : undefined), [valid, room])

  if (!valid) {
    return <div className="ov-error">Link sem sala. Copie o link do overlay pelo painel.</div>
  }

  // &sem=timer,placar tira overlays da fonte (não aparecem de jeito nenhum, seja qual for o estado salvo)
  const without = new Set((params.get('sem') ?? '').split(',').map((s) => s.trim()).filter(Boolean))
  const mods = (id === 'tudo' ? MODULES : [getModule(id)].filter((m): m is ModuleDef => !!m)).filter(
    (m) => !without.has(m.id),
  )
  // &tamanho=60 ou &tamanho=placar:60 muda o tamanho direto no link (vale por cima do painel)
  const size = parseSizeParam(params.get('tamanho'))
  if (mods.length === 0 && without.size) return null
  if (mods.length === 0) return <div className="ov-error">Overlay "{id}" não existe.</div>

  return (
    <RoomContext.Provider value={{ room, modules: MODULES }}>
      <div className={`ov-stage ${themeClass(appearance.theme)}`}>
        {mods.map((m) => (
          <ModuleOverlay key={m.id} room={room} mod={m} appearance={appearance} size={size.mods[m.id] ?? size.all} />
        ))}
      </div>
    </RoomContext.Provider>
  )
}
