import type { OverlayProps } from '../types'
import { asList } from '../types'
import type { SocialItem, SocialsState } from './index'
import { NETWORKS, NetworkIcon } from './networks'
import { Placed, resolvePos } from '../placement'
import { useTick } from '../../sync/hooks'

function Badge({ it }: { it: SocialItem }) {
  const n = NETWORKS[it.network] ?? NETWORKS.site
  return (
    <div className="social" key={it.id + it.handle}>
      <span className="social-icon" style={{ background: n.color, color: it.network === 'kick' ? '#111' : '#fff' }}>
        <NetworkIcon network={it.network} size={38} />
      </span>
      <span className="social-handle">{it.handle}</span>
    </div>
  )
}

export function SocialsOverlay({ state, now }: OverlayProps<SocialsState>) {
  const items = asList<SocialItem>(state.items)
  const rotate = state.layout === 'rotate' && items.length > 1
  useTick(500, state.visible && rotate)
  const interval = Math.max(2, state.intervalSec) * 1000
  const index = rotate ? Math.floor(now() / interval) % items.length : 0

  return (
    <Placed pos={resolvePos(state.pos, undefined, { x: 100, y: 100 })}>
      <div className={`ov-pop socials ${state.layout === 'list' ? 'socials-list' : ''} ${state.visible && items.length ? 'is-visible' : ''}`}>
        {rotate ? (
          <>
            <Badge key={index} it={items[index]} />
            <div className="social-dots">
              {items.map((it, i) => <i key={it.id} className={i === index ? 'on' : ''} />)}
            </div>
          </>
        ) : (
          items.map((it) => <Badge key={it.id} it={it} />)
        )}
      </div>
    </Placed>
  )
}
