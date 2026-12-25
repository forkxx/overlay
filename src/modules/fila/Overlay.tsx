import type { OverlayProps } from '../types'
import type { FilaState } from './index'
import { publicName, queueOf, type FilaData } from './logic'
import { filaPath } from './ops'
import { GAMES } from './topbr'
import { PlayerInfo } from './PlayerInfo'
import { Placed, resolvePos } from '../placement'
import { useRoom } from '../../sync/RoomContext'
import { useSynced } from '../../sync/hooks'

export function FilaOverlay({ state }: OverlayProps<FilaState>) {
  const { room } = useRoom()
  const { value: data } = useSynced<FilaData | null>(room ? filaPath(room) : null, null)
  const queue = queueOf(data)
  const shown = queue.slice(0, Math.max(1, state.show))
  const rest = queue.length - shown.length
  const unit = GAMES.find((g) => g.id === state.game)?.unit ?? ''
  const cur = data?.agora

  return (
    <Placed pos={resolvePos(state.pos, undefined, { x: 100, y: 50 })}>
      <div className={`ov-pop ov-card fila ${state.visible ? 'is-visible' : ''}`}>
        <div className="fl-head">
          <span className="ov-label">{state.title}</span>
          <span className="fl-count">{queue.length} na fila</span>
        </div>
        {cur && (
          <div className="fl-now" key={cur.key}>
            <span className="fl-tag">Jogando agora</span>
            <div className="fl-line">
              <span className="fl-name">{publicName(cur)}</span>
              <PlayerInfo p={cur} unit={unit} />
            </div>
          </div>
        )}
        {shown.map((p, i) => (
          <div key={p.key} className={`fl-row fl-line ${i === 0 ? 'is-next' : ''}`}>
            <span className="fl-pos">{i + 1}</span>
            <span className="fl-name">{publicName(p)}</span>
            <PlayerInfo p={p} unit={unit} />
          </div>
        ))}
        {rest > 0 && <div className="fl-rest">e mais {rest}</div>}
        <div className="fl-foot">
          {data?.aberta ? <>Digite <b>{state.command}</b> no chat para entrar</> : 'Fila fechada'}
        </div>
      </div>
    </Placed>
  )
}
