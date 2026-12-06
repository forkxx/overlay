import type { OverlayProps } from '../types'
import { asList } from '../types'
import type { CounterItem, CounterState } from './index'
import { Placed, resolvePos } from '../placement'
import { Num } from '../../components/Num'

export function CounterOverlay({ state }: OverlayProps<CounterState>) {
  const items = asList<CounterItem>(state.items)
  return (
    <Placed pos={resolvePos(state.pos, undefined, { x: 100, y: 25 })}>
      <div className={`ov-pop counters ${state.visible ? 'is-visible' : ''}`}>
        {items.map((it) => (
          <div key={it.id} className="counter" style={{ ['--c' as string]: it.color }}>
            <span className="counter-label">{it.label}</span>
            <span className="counter-value" key={it.value}><Num value={it.value} /></span>
          </div>
        ))}
      </div>
    </Placed>
  )
}
