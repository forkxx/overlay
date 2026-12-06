import type { OverlayProps } from '../types'
import { asList } from '../types'
import type { Sponsor, SponsorsState } from './index'
import { Placed, resolvePos } from '../placement'
import { useTick } from '../../sync/hooks'

export function SponsorsOverlay({ state, now }: OverlayProps<SponsorsState>) {
  const items = asList<Sponsor>(state.items)
  useTick(500, state.visible && items.length > 1)
  const interval = Math.max(2, state.intervalSec) * 1000
  const index = items.length ? Math.floor(now() / interval) % items.length : 0
  const it = items[index]

  return (
    <Placed pos={resolvePos(state.pos, undefined, { x: 0, y: 100 })}>
      <div className={`ov-pop sponsor ${state.visible && it ? 'is-visible' : ''}`} style={{ ['--sp' as string]: it?.color ?? '#f5a524' }}>
        {state.label && <div className="sponsor-tag">{state.label}</div>}
        {it && (
          <div className="sponsor-body" key={it.id + index}>
            {it.logoUrl && <img className="sponsor-logo" src={it.logoUrl} alt="" />}
            <div>
              <div className="sponsor-name">{it.name}</div>
              {it.line && <div className="sponsor-line">{it.line}</div>}
            </div>
          </div>
        )}
      </div>
    </Placed>
  )
}
