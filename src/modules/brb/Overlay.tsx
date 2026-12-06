import type { OverlayProps } from '../types'
import { formatDuration } from '../types'
import type { BrbState } from './index'
import { useTick } from '../../sync/hooks'
import { useOtherModule } from '../../sync/RoomContext'
import { Num } from '../../components/Num'
import { Icon } from '../../components/Icon'
import { music } from '../musica'

export function BrbOverlay({ state, now }: OverlayProps<BrbState>) {
  useTick(250, state.visible && state.returnAt !== null)
  const remaining = state.returnAt ? state.returnAt - now() : null
  const song = useOtherModule(music).state
  const socials = state.socials.split('\n').map((s) => s.trim()).filter(Boolean)
  const showSong = state.fullscreen && state.showMusic && song.visible && song.title

  return (
    <div
      className={`brb ${state.fullscreen ? 'brb-full' : 'brb-banner'} ${state.visible ? 'is-visible' : ''}`}
      style={{ ['--accent' as string]: state.accent }}
    >
      <div className="brb-box">
        {state.logoUrl && <img className="brb-logo" src={state.logoUrl} alt="" />}
        {state.brand && <div className="brb-brand">{state.brand}</div>}
        <div className="brb-title">{state.title}</div>
        {state.subtitle && <div className="brb-subtitle">{state.subtitle}</div>}
        {remaining !== null && (
          <div className="brb-countdown">{remaining > 0 ? <Num value={formatDuration(remaining)} /> : 'Voltando...'}</div>
        )}
        {showSong && (
          <div className="brb-song">
            <Icon name="music" size={30} />
            <span>{song.title}</span>
            {song.artist && <span className="brb-song-artist">{song.artist}</span>}
          </div>
        )}
      </div>
      {state.fullscreen && socials.length > 0 && (
        <div className="brb-socials">
          {socials.map((s, i) => <span key={i}>{s}</span>)}
        </div>
      )}
    </div>
  )
}
