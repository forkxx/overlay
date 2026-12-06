import type { ControlProps } from '../types'
import { fireTransition, type TransitionState } from './index'
import { Field } from '../../components/ui'
import { Icon } from '../../components/Icon'

export function TransitionControl({ state, update, now }: ControlProps<TransitionState>) {
  return (
    <div className="stack">
      <button className="btn huge primary" onClick={() => update((s) => fireTransition(s, now()))}>
        <Icon name="zap" /> Disparar transição
      </button>
      <p className="muted">
        Deixe esta fonte por cima de tudo no OBS. Aperte o botão e troque de cena quando a faixa cobrir a tela
        (na metade do tempo).
      </p>
      <div className="row wrap">
        <Field label="Texto">
          <input className="input" value={state.text} onChange={(e) => update({ text: e.target.value })} />
        </Field>
        <Field label="Parte colorida">
          <input className="input" value={state.accentText} onChange={(e) => update({ accentText: e.target.value })} />
        </Field>
      </div>
      <Field label="Logo (link de imagem, opcional; aparece no lugar do texto)">
        <input className="input" placeholder="https://…/logo.png" value={state.logoUrl} onChange={(e) => update({ logoUrl: e.target.value.trim() })} />
      </Field>
      <Field label="Cor">
        <input type="color" className="color" value={state.color} onChange={(e) => update({ color: e.target.value })} />
      </Field>
      <Field label={`Duração: ${(state.durationMs / 1000).toFixed(1)} s`}>
        <input type="range" min={10} max={40} value={Math.round(state.durationMs / 100)} onChange={(e) => update({ durationMs: Number(e.target.value) * 100 })} />
      </Field>
    </div>
  )
}
