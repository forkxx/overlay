import type { OverlayProps } from '../types'
import { asList } from '../types'
import type { Challenge, ChallengesState } from './index'
import { Placed, resolvePos } from '../placement'
import { Icon } from '../../components/Icon'

export function ChallengesOverlay({ state }: OverlayProps<ChallengesState>) {
  const items = asList<Challenge>(state.items)
  const shown = state.hideDone ? items.filter((i) => !i.done) : items
  const done = items.filter((i) => i.done).length

  return (
    <Placed pos={resolvePos(state.pos, undefined, { x: 0, y: 0 })}>
      <div className={`ov-pop ov-card challenges ${state.visible ? 'is-visible' : ''}`}>
        {state.title && <div className="ov-label">{state.title}</div>}
        {shown.map((it) => (
          <div key={it.id + it.done} className={`ch-item ${it.done ? 'is-done' : ''}`}>
            <span className="ch-box">{it.done && <Icon name="check" size={28} />}</span>
            <span className="ch-text">{it.text}</span>
          </div>
        ))}
        {items.length > 0 && (
          <div className="ch-progress">
            <div className="ch-bar"><i style={{ width: `${(done / items.length) * 100}%` }} /></div>
            <span>{done} de {items.length}</span>
          </div>
        )}
      </div>
    </Placed>
  )
}
