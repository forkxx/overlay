import { useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { getModule, MODULES } from '../modules/registry'
import type { ModuleDef } from '../modules/types'
import { useModuleState, useServerNow } from '../sync/hooks'
import { isValidRoomId } from '../sync/room'
import { RoomContext } from '../sync/RoomContext'

function ModuleOverlay({ room, mod }: { room: string; mod: ModuleDef }) {
  const { state, loaded } = useModuleState(room, mod)
  const now = useServerNow()
  if (!loaded) return null
  return <mod.Overlay state={state} now={now} />
}

/** Página carregada no OBS (Browser Source). Fundo transparente. */
export function OverlayPage() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const room = params.get('sala')

  useEffect(() => {
    document.documentElement.classList.add('overlay-mode')
    return () => document.documentElement.classList.remove('overlay-mode')
  }, [])

  if (!isValidRoomId(room)) {
    return <div className="ov-error">Link sem sala. Copie o link do overlay pelo painel.</div>
  }

  const mods = id === 'tudo' ? MODULES : [getModule(id)].filter((m): m is ModuleDef => !!m)
  if (mods.length === 0) return <div className="ov-error">Overlay "{id}" não existe.</div>

  return (
    <RoomContext.Provider value={{ room, modules: MODULES }}>
      <div className="ov-stage">
        {mods.map((m) => (
          <ModuleOverlay key={m.id} room={room} mod={m} />
        ))}
      </div>
    </RoomContext.Provider>
  )
}
