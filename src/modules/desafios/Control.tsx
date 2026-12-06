import { useState } from 'react'
import type { ControlProps } from '../types'
import { asList, move, uid } from '../types'
import type { Challenge, ChallengesState } from './index'
import { Field, Toggle } from '../../components/ui'
import { RowTools, ShowButton } from '../../components/ListTools'
import { PositionPicker } from '../../components/PositionPicker'
import { Icon } from '../../components/Icon'

export function ChallengesControl({ state, update }: ControlProps<ChallengesState>) {
  const items = asList<Challenge>(state.items)
  const [draft, setDraft] = useState('')
  const setItems = (next: Challenge[]) => update({ items: next })
  const patch = (i: number, p: Partial<Challenge>) => setItems(items.map((it, j) => (j === i ? { ...it, ...p } : it)))
  const add = () => {
    if (!draft.trim()) return
    setItems([...items, { id: uid(), text: draft.trim(), done: false }])
    setDraft('')
  }

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} />

      <div className="stack-sm">
        {items.map((it, i) => (
          <div key={it.id} className="list-row">
            <button
              className={`btn check-btn ${it.done ? 'on' : ''}`}
              onClick={() => patch(i, { done: !it.done })}
              aria-label={it.done ? 'Desmarcar' : 'Marcar como feito'}
            >
              {it.done && <Icon name="check" size={22} />}
            </button>
            <input className="input grow" value={it.text} onChange={(e) => patch(i, { text: e.target.value })} aria-label="Desafio" />
            <RowTools
              first={i === 0}
              last={i === items.length - 1}
              onUp={() => setItems(move(items, i, -1))}
              onDown={() => setItems(move(items, i, 1))}
              onRemove={() => setItems(items.filter((_, j) => j !== i))}
            />
          </div>
        ))}
        <form className="row" onSubmit={(e) => { e.preventDefault(); add() }}>
          <input className="input grow" placeholder="Novo desafio" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button className="btn primary" type="submit"><Icon name="plus" size={18} /> Adicionar</button>
        </form>
        {items.some((i) => i.done) && (
          <button className="btn" onClick={() => setItems(items.map((i) => ({ ...i, done: false })))}>
            <Icon name="reset" size={18} /> Desmarcar todos
          </button>
        )}
      </div>

      <Field label="Título">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Toggle label="Tirar da tela os concluídos" checked={state.hideDone} onChange={(hideDone) => update({ hideDone })} />
      <PositionPicker moduleId="desafios" value={state.pos} onChange={(pos) => update({ pos })} />
    </div>
  )
}
