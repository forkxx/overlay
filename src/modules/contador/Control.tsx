import type { ControlProps } from '../types'
import { asList, move, uid } from '../types'
import { bumpCounter, type CounterItem, type CounterState } from './index'
import { RowTools, ShowButton } from '../../components/ListTools'
import { PositionPicker } from '../../components/PositionPicker'
import { Icon } from '../../components/Icon'
import { Num } from '../../components/Num'

const COLORS = ['#e5484d', '#30a46c', '#7c5cff', '#3b82f6', '#f5a524']

export function CounterControl({ state, update }: ControlProps<CounterState>) {
  const items = asList<CounterItem>(state.items)
  const setItems = (next: CounterItem[]) => update({ items: next })
  const patch = (i: number, p: Partial<CounterItem>) => setItems(items.map((it, j) => (j === i ? { ...it, ...p } : it)))

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} />

      {items.map((it, i) => (
        <div key={it.id} className="sub-card stack-sm" style={{ borderColor: it.color }}>
          <div className="list-row">
            <input type="color" className="color" value={it.color} onChange={(e) => patch(i, { color: e.target.value })} aria-label="Cor" />
            <input className="input grow" value={it.label} onChange={(e) => patch(i, { label: e.target.value })} aria-label="Nome do contador" />
            <RowTools
              first={i === 0}
              last={i === items.length - 1}
              onUp={() => setItems(move(items, i, -1))}
              onDown={() => setItems(move(items, i, 1))}
              onRemove={() => setItems(items.filter((_, j) => j !== i))}
            />
          </div>
          <div className="score-row">
            <button className="btn big" onClick={() => update((s) => bumpCounter(s, it.id, -1))} aria-label="Diminuir">−</button>
            <span className="score-value"><Num value={it.value} /></span>
            <button className="btn big primary" onClick={() => update((s) => bumpCounter(s, it.id, 1))} aria-label="Aumentar">+</button>
          </div>
        </div>
      ))}

      <div className="row wrap">
        <button
          className="btn"
          onClick={() => setItems([...items, { id: uid(), label: 'Novo', value: 0, color: COLORS[items.length % COLORS.length] }])}
        >
          <Icon name="plus" size={18} /> Adicionar contador
        </button>
        <button className="btn danger" onClick={() => setItems(items.map((it) => ({ ...it, value: 0 })))}>Zerar todos</button>
      </div>

      <PositionPicker moduleId="contador" value={state.pos} onChange={(pos) => update({ pos })} />
    </div>
  )
}
