import type { ControlProps } from '../types'
import { asList, move, uid } from '../types'
import type { OutroStat, OutroState } from './index'
import { Field } from '../../components/ui'
import { RowTools, ShowButton } from '../../components/ListTools'
import { Icon } from '../../components/Icon'

export function OutroControl({ state, update }: ControlProps<OutroState>) {
  const stats = asList<OutroStat>(state.stats)
  const setStats = (next: OutroStat[]) => update({ stats: next })
  const patch = (i: number, p: Partial<OutroStat>) => setStats(stats.map((it, j) => (j === i ? { ...it, ...p } : it)))

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} what="tela" />
      <Field label="Mensagem">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Field label="Texto de apoio">
        <input className="input" value={state.subtitle} onChange={(e) => update({ subtitle: e.target.value })} />
      </Field>
      <Field label="Destaques da live">
        <div className="stack-sm">
          {stats.map((s, i) => (
            <div key={s.id} className="list-row">
              <input className="input grow" value={s.label} onChange={(e) => patch(i, { label: e.target.value })} aria-label="Nome" />
              <input className="input" style={{ maxWidth: 130 }} value={s.value} onChange={(e) => patch(i, { value: e.target.value })} aria-label="Valor" />
              <RowTools
                first={i === 0}
                last={i === stats.length - 1}
                onUp={() => setStats(move(stats, i, -1))}
                onDown={() => setStats(move(stats, i, 1))}
                onRemove={() => setStats(stats.filter((_, j) => j !== i))}
              />
            </div>
          ))}
          {stats.length < 4 && (
            <button className="btn" onClick={() => setStats([...stats, { id: uid(), label: 'Destaque', value: '' }])}>
              <Icon name="plus" size={18} /> Adicionar destaque
            </button>
          )}
        </div>
      </Field>
      <Field label="Próxima live">
        <input className="input" value={state.next} onChange={(e) => update({ next: e.target.value })} />
      </Field>
      <Field label="Nome do canal (opcional, aparece em cima)">
        <input className="input" value={state.brand} onChange={(e) => update({ brand: e.target.value })} />
      </Field>
      <Field label="Cor de destaque">
        <input type="color" className="color" value={state.accent} onChange={(e) => update({ accent: e.target.value })} />
      </Field>
    </div>
  )
}
