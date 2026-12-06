import type { OverlayProps } from '../types'
import type { MusicState } from './index'
import { Placed, resolvePos } from '../placement'
import { Icon } from '../../components/Icon'

export function MusicOverlay({ state }: OverlayProps<MusicState>) {
  return (
    <Placed pos={resolvePos(state.pos, undefined, { x: 0, y: 0 })}>
      <div className={`ov-pop music ${state.visible ? 'is-visible' : ''}`} key={state.title}>
        <div className="music-cover">
          {state.coverUrl ? <img src={state.coverUrl} alt="" /> : <Icon name="music" size={48} />}
        </div>
        <div className="music-text">
          {state.label && <div className="ov-label">{state.label}</div>}
          <div className="music-title">{state.title}</div>
          {state.artist && <div className="music-artist">{state.artist}</div>}
        </div>
        <div className="music-bars" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${i * -0.23}s` }} />)}
        </div>
      </div>
    </Placed>
  )
}
