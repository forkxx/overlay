import type { ControlProps } from '../types'
import { formatDuration } from '../types'
import { BRB_PRESETS, type BrbState } from './index'
import { Field, Toggle } from '../../components/ui'
import { useTick } from '../../sync/hooks'

export function BrbControl({ state, update, now }: ControlProps<BrbState>) {
  useTick(500, state.returnAt !== null)
  const remaining = state.returnAt ? state.returnAt - now() : 0

  return (
    <div className="stack">
      <button
        className={`btn huge ${state.visible ? 'danger' : 'primary'}`}
        onClick={() => update({ visible: !state.visible })}
      >
        {state.visible ? '■ Esconder tela' : '▶ Mostrar tela'}
      </button>

      <div className="chips">
        {BRB_PRESETS.map((p) => (
          <button
            key={p}
            className={`chip ${state.title === p ? 'active' : ''}`}
            onClick={() => update({ title: p })}
          >
            {p}
          </button>
        ))}
      </div>

      <Field label="Mensagem principal">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Field label="Texto de apoio">
        <input className="input" value={state.subtitle} onChange={(e) => update({ subtitle: e.target.value })} />
      </Field>

      <Field label={`Volto em ${state.returnAt ? `(faltam ${formatDuration(remaining)})` : ''}`}>
        <div className="row wrap">
          {[2, 5, 10, 15].map((min) => (
            <button key={min} className="btn" onClick={() => update({ returnAt: now() + min * 60_000 })}>
              {min} min
            </button>
          ))}
          <button className="btn" disabled={!state.returnAt} onClick={() => update({ returnAt: null })}>
            Sem contagem
          </button>
        </div>
      </Field>

      <Toggle
        label="Cobrir a tela inteira"
        checked={state.fullscreen}
        onChange={(fullscreen) => update({ fullscreen })}
      />
      <Field label="Cor de destaque">
        <input type="color" className="color" value={state.accent} onChange={(e) => update({ accent: e.target.value })} />
      </Field>
    </div>
  )
}
