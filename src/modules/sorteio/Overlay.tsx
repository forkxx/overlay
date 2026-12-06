import type { OverlayProps } from '../types'
import { raffleNames, spinProgress, wheelAngle, type RaffleState } from './index'
import { useTick } from '../../sync/hooks'

const COLORS = ['#7c5cff', '#3b82f6', '#30a46c', '#f5a524', '#e5484d', '#ec4899', '#14b8a6', '#a855f7']
const R = 300

function slicePath(i: number, n: number) {
  if (n === 1) return `M0 ${-R}A${R} ${R} 0 1 1 0 ${R}A${R} ${R} 0 1 1 0 ${-R}Z`
  const a0 = (i / n) * Math.PI * 2
  const a1 = ((i + 1) / n) * Math.PI * 2
  const p = (a: number) => `${(Math.sin(a) * R).toFixed(2)} ${(-Math.cos(a) * R).toFixed(2)}`
  return `M0 0L${p(a0)}A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}Z`
}

export function RaffleOverlay({ state, now }: OverlayProps<RaffleState>) {
  const names = raffleNames(state)
  const t = spinProgress(state, now())
  const spinning = !!state.spin && t < 1
  useTick(16, state.visible && spinning)
  const angle = wheelAngle(state, now())
  const n = Math.max(1, names.length)
  const font = Math.max(14, Math.min(34, 520 / n))
  const done = !!state.spin && !spinning

  return (
    <div className={`ov-full-dim raffle-wrap ${state.visible ? 'is-visible' : ''}`}>
      <div className="raffle">
        <div className="raffle-wheel">
          <svg viewBox={`${-R - 20} ${-R - 20} ${R * 2 + 40} ${R * 2 + 40}`} width="680" height="680">
            <g transform={`rotate(${angle})`}>
              {names.map((name, i) => {
                const mid = ((i + 0.5) / n) * 360
                return (
                  <g key={i}>
                    <path d={slicePath(i, n)} fill={COLORS[i % COLORS.length]} stroke="#12141c" strokeWidth={3} />
                    <text
                      transform={mid > 180 ? `rotate(${mid + 90}) translate(${-(R - 24)} 0)` : `rotate(${mid - 90}) translate(${R - 24} 0)`}
                      textAnchor={mid > 180 ? 'start' : 'end'}
                      dominantBaseline="central"
                      fontSize={font}
                      fontWeight={600}
                      fill="#fff"
                    >
                      {name.length > 16 ? name.slice(0, 15) + '…' : name}
                    </text>
                  </g>
                )
              })}
            </g>
            <circle r={R} fill="none" stroke="#12141c" strokeWidth={14} />
            <circle r={54} fill="#12141c" stroke="#fff" strokeWidth={6} />
          </svg>
          <div className="raffle-pointer" />
        </div>
        <div className="raffle-side">
          <div className="ov-label">{state.title}</div>
          <div className={`raffle-name ${done ? 'is-done' : ''}`} key={done ? state.spin?.name : 'spin'}>
            {done ? state.spin?.name : spinning ? 'Girando…' : `${names.length} participantes`}
          </div>
          {state.prize && <div className="raffle-prize">Prêmio: {state.prize}</div>}
        </div>
      </div>
    </div>
  )
}
