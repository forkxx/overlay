import type { OverlayProps } from '../types'
import { formatDuration } from '../types'
import { timerDisplayMs, type TimerState } from './index'
import { useTick } from '../../sync/hooks'

export function TimerOverlay({ state, now }: OverlayProps<TimerState>) {
  useTick(200, state.running)
  const ms = timerDisplayMs(state, now())
  const started = state.running || state.elapsedMs > 0
  const finished = state.mode === 'countdown' && started && ms <= 0

  return (
    <div className={`ov-anchor ov-${state.position}`}>
      <div className={`timer ${state.visible ? 'is-visible' : ''} ${finished ? 'is-finished' : ''}`}>
        {state.label && <div className="timer-label">{state.label}</div>}
        <div className="timer-value">{finished && state.endText ? state.endText : formatDuration(ms)}</div>
      </div>
    </div>
  )
}
