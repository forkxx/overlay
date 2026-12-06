import type { ControlProps } from '../types'
import { asList, move, uid } from '../types'
import type { SocialItem, SocialsState } from './index'
import { NETWORKS, type Network } from './networks'
import { Field } from '../../components/ui'
import { RowTools, ShowButton } from '../../components/ListTools'
import { PositionPicker } from '../../components/PositionPicker'
import { Icon } from '../../components/Icon'

export function SocialsControl({ state, update }: ControlProps<SocialsState>) {
  const items = asList<SocialItem>(state.items)
  const setItems = (next: SocialItem[]) => update({ items: next })
  const patch = (i: number, p: Partial<SocialItem>) => setItems(items.map((it, j) => (j === i ? { ...it, ...p } : it)))

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} />

      <div className="stack-sm">
        {items.map((it, i) => (
          <div key={it.id} className="list-row">
            <select className="input" style={{ maxWidth: 140 }} value={it.network} onChange={(e) => patch(i, { network: e.target.value as Network })}>
              {Object.entries(NETWORKS).map(([k, n]) => <option key={k} value={k}>{n.name}</option>)}
            </select>
            <input className="input grow" value={it.handle} onChange={(e) => patch(i, { handle: e.target.value })} aria-label="Usuário" />
            <RowTools
              first={i === 0}
              last={i === items.length - 1}
              onUp={() => setItems(move(items, i, -1))}
              onDown={() => setItems(move(items, i, 1))}
              onRemove={() => setItems(items.filter((_, j) => j !== i))}
            />
          </div>
        ))}
        <button className="btn" onClick={() => setItems([...items, { id: uid(), network: 'instagram', handle: '@' }])}>
          <Icon name="plus" size={18} /> Adicionar rede
        </button>
      </div>

      <Field label="Como mostrar">
        <div className="segmented">
          <button className={state.layout === 'rotate' ? 'active' : ''} onClick={() => update({ layout: 'rotate' })}>Uma de cada vez</button>
          <button className={state.layout === 'list' ? 'active' : ''} onClick={() => update({ layout: 'list' })}>Todas juntas</button>
        </div>
      </Field>
      {state.layout === 'rotate' && (
        <Field label={`Trocar a cada ${state.intervalSec} segundos`}>
          <input type="range" min={3} max={30} value={state.intervalSec} onChange={(e) => update({ intervalSec: Number(e.target.value) })} />
        </Field>
      )}
      <PositionPicker moduleId="redes" value={state.pos} onChange={(pos) => update({ pos })} />
    </div>
  )
}
