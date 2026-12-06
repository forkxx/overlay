import type { ControlProps } from '../types'
import { raffleNames, spinProgress, spinRaffle, type RaffleState } from './index'
import { Field } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { Icon } from '../../components/Icon'
import { useTick } from '../../sync/hooks'

export function RaffleControl({ state, update, now }: ControlProps<RaffleState>) {
  const names = raffleNames(state)
  const spinning = !!state.spin && spinProgress(state, now()) < 1
  useTick(250, spinning)

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} what="roleta" />

      <button className="btn huge primary" disabled={names.length < 2 || spinning} onClick={() => update((s) => spinRaffle(s, now()))}>
        <Icon name="wheel" /> {spinning ? 'Girando…' : 'Girar roleta'}
      </button>

      {state.spin && !spinning && (
        <div className="sub-card stack-sm">
          <span className="field-label">Sorteado</span>
          <b style={{ fontSize: '1.4rem' }}>{state.spin.name}</b>
          <div className="row wrap">
            <button
              className="btn"
              onClick={() =>
                update((s) => {
                  const lines = s.entries.split('\n')
                  const i = lines.findIndex((l) => l.trim() === s.spin?.name)
                  if (i >= 0) lines.splice(i, 1)
                  return { ...s, entries: lines.join('\n') }
                })
              }
            >
              <Icon name="trash" size={18} /> Tirar da lista
            </button>
            <button className="btn" onClick={() => update({ spin: null })}>Limpar resultado</button>
          </div>
        </div>
      )}

      <Field label={`Participantes, um por linha (${names.length})`}>
        <textarea className="input" rows={6} value={state.entries} onChange={(e) => update({ entries: e.target.value })} />
      </Field>
      <Field label="Título">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Field label="Prêmio (opcional)">
        <input className="input" placeholder="ex.: skin do passe" value={state.prize} onChange={(e) => update({ prize: e.target.value })} />
      </Field>
      <Field label={`Tempo girando: ${Math.round(state.durationMs / 1000)} s`}>
        <input type="range" min={3} max={15} value={Math.round(state.durationMs / 1000)} onChange={(e) => update({ durationMs: Number(e.target.value) * 1000 })} />
      </Field>
    </div>
  )
}
