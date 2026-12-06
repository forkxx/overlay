import type { OverlayProps } from '../types'
import { teamTag, type VersusState, type VsTeam } from './index'
import { useOtherModule } from '../../sync/RoomContext'
import { scoreboard } from '../scoreboard'

function Side({ team, side }: { team: VsTeam; side: 'left' | 'right' }) {
  return (
    <div className={`vs-side vs-${side}`} style={{ ['--team' as string]: team.color }}>
      <div className="vs-crest">
        {team.logoUrl ? <img src={team.logoUrl} alt="" /> : <span>{teamTag(team)}</span>}
      </div>
      <div className="vs-name">{team.name}</div>
    </div>
  )
}

export function VersusOverlay({ state }: OverlayProps<VersusState>) {
  const sb = useOtherModule(scoreboard).state
  const pick = (side: 'left' | 'right'): VsTeam =>
    state.fromScoreboard ? { ...state[side], name: sb[side].name, color: sb[side].color } : state[side]

  return (
    <div className={`versus ${state.visible ? 'is-visible' : ''}`}>
      <Side team={pick('left')} side="left" />
      <Side team={pick('right')} side="right" />
      <div className="vs-mid">
        {state.title && <div className="vs-title">{state.title}</div>}
        <div className="vs-vs">VS</div>
        {state.subtitle && <div className="vs-sub">{state.subtitle}</div>}
      </div>
    </div>
  )
}
