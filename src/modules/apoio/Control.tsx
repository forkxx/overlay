import type { ControlProps } from '../types'
import { asList, move, uid } from '../types'
import type { Sponsor, SponsorsState } from './index'
import { Field } from '../../components/ui'
import { RowTools, ShowButton } from '../../components/ListTools'
import { PositionPicker } from '../../components/PositionPicker'
import { Icon } from '../../components/Icon'

export function SponsorsControl({ state, update }: ControlProps<SponsorsState>) {
  const items = asList<Sponsor>(state.items)
  const setItems = (next: Sponsor[]) => update({ items: next })
  const patch = (i: number, p: Partial<Sponsor>) => setItems(items.map((it, j) => (j === i ? { ...it, ...p } : it)))

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} />

      {items.map((it, i) => (
        <div key={it.id} className="sub-card stack-sm">
          <div className="list-row">
            <input type="color" className="color" value={it.color} onChange={(e) => patch(i, { color: e.target.value })} aria-label="Cor" />
            <input className="input grow" value={it.name} onChange={(e) => patch(i, { name: e.target.value })} aria-label="Nome" placeholder="Nome" />
            <RowTools
              first={i === 0}
              last={i === items.length - 1}
              onUp={() => setItems(move(items, i, -1))}
              onDown={() => setItems(move(items, i, 1))}
              onRemove={() => setItems(items.filter((_, j) => j !== i))}
            />
          </div>
          <input className="input" value={it.line} onChange={(e) => patch(i, { line: e.target.value })} placeholder="Frase ou cupom" aria-label="Frase ou cupom" />
          <input className="input" value={it.logoUrl} onChange={(e) => patch(i, { logoUrl: e.target.value.trim() })} placeholder="Logo (link de imagem, opcional)" aria-label="Logo" />
        </div>
      ))}
      <button className="btn" onClick={() => setItems([...items, { id: uid(), name: 'Parceiro', line: '', logoUrl: '', color: '#7c5cff' }])}>
        <Icon name="plus" size={18} /> Adicionar apoiador
      </button>

      <Field label="Selo (texto da faixa lateral)">
        <input className="input" value={state.label} onChange={(e) => update({ label: e.target.value })} />
      </Field>
      <Field label={`Trocar a cada ${state.intervalSec} segundos`}>
        <input type="range" min={4} max={60} value={state.intervalSec} onChange={(e) => update({ intervalSec: Number(e.target.value) })} />
      </Field>
      <PositionPicker moduleId="apoio" value={state.pos} onChange={(pos) => update({ pos })} />
    </div>
  )
}
