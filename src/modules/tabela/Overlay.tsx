import type { OverlayProps } from '../types'
import { sortedRows, type StandingsState } from './index'
import { Num } from '../../components/Num'

export function StandingsOverlay({ state }: OverlayProps<StandingsState>) {
  const rows = sortedRows(state)
  return (
    <div className={`ov-full-dim standings-wrap ${state.visible ? 'is-visible' : ''}`}>
      <div className="ov-card standings">
        <div className="st-head">
          <div className="st-title">{state.title}</div>
          {state.subtitle && <div className="ov-label">{state.subtitle}</div>}
        </div>
        <div className="st-row st-cols">
          <span>#</span><span>Time</span><span>V</span><span>D</span><span>Pts</span>
        </div>
        {rows.map((r, i) => (
          <div
            key={r.id}
            className={`st-row ${i < state.qualify ? 'is-q' : ''}`}
            style={{ ['--team' as string]: r.color, animationDelay: `${0.15 + i * 0.07}s` }}
          >
            <span className="st-pos">{i + 1}</span>
            <span className="st-name"><i />{r.name}</span>
            <span><Num value={r.w} /></span>
            <span><Num value={r.l} /></span>
            <b><Num value={r.total} /></b>
          </div>
        ))}
      </div>
    </div>
  )
}
