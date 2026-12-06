import type { OverlayProps } from '../types'
import { asList } from '../types'
import type { OutroStat, OutroState } from './index'

export function OutroOverlay({ state }: OverlayProps<OutroState>) {
  const stats = asList<OutroStat>(state.stats).filter((s) => s.label || s.value)
  return (
    <div className={`outro ${state.visible ? 'is-visible' : ''}`} style={{ ['--accent' as string]: state.accent }}>
      <div className="outro-box">
        {state.brand && <div className="brb-brand">{state.brand}</div>}
        <div className="outro-title">{state.title}</div>
        {state.subtitle && <div className="brb-subtitle">{state.subtitle}</div>}
        {stats.length > 0 && (
          <div className="outro-stats">
            {stats.map((s, i) => (
              <div key={s.id} className="outro-stat" style={{ animationDelay: `${0.5 + i * 0.12}s` }}>
                <div className="ov-label">{s.label}</div>
                <div className="outro-value">{s.value}</div>
              </div>
            ))}
          </div>
        )}
        {state.next && <div className="outro-next">{state.next}</div>}
      </div>
    </div>
  )
}
