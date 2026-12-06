import type { OverlayProps } from '../types'
import type { ScoreboardState } from './index'
import { Num } from '../../components/Num'

export function ScoreboardOverlay({ state }: OverlayProps<ScoreboardState>) {
  const { left, right } = state
  return (
    <div className={`ov-anchor ov-${state.position}-center`}>
      <div className={`scoreboard ${state.visible ? 'is-visible' : ''}`}>
        <div className="sb-team sb-left" style={{ ['--team' as string]: left.color }}>
          <span className="sb-name">{left.name}</span>
          <span className="sb-score" key={left.score}><Num value={left.score} /></span>
        </div>
        {state.title && <div className="sb-title">{state.title}</div>}
        <div className="sb-team sb-right" style={{ ['--team' as string]: right.color }}>
          <span className="sb-score" key={right.score}><Num value={right.score} /></span>
          <span className="sb-name">{right.name}</span>
        </div>
      </div>
    </div>
  )
}
