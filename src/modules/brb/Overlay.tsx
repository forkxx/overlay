import type { OverlayProps } from '../types'
import { formatDuration } from '../types'
import type { BrbState } from './index'
import { useTick } from '../../sync/hooks'

export function BrbOverlay({ state, now }: OverlayProps<BrbState>) {
  useTick(250, state.visible && state.returnAt !== null)
  const remaining = state.returnAt ? state.returnAt - now() : null

  return (
    <div
      className={`brb ${state.fullscreen ? 'brb-full' : 'brb-banner'} ${state.visible ? 'is-visible' : ''}`}
      style={{ ['--accent' as string]: state.accent }}
    >
      <div className="brb-box">
        <div className="brb-title">{state.title}</div>
        {state.subtitle && <div className="brb-subtitle">{state.subtitle}</div>}
        {remaining !== null && (
          <div className="brb-countdown">{remaining > 0 ? formatDuration(remaining) : 'Voltando...'}</div>
        )}
      </div>
    </div>
  )
}
