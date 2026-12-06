import type { ControlProps } from '../types'
import { buildRounds, roundName, type BracketState, type MatchResult } from './index'
import { Field } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { useTeams } from '../../components/Teams'
import { Icon } from '../../components/Icon'

export function BracketControl({ state, update }: ControlProps<BracketState>) {
  const { rounds, champion } = buildRounds(state)
  const { teams } = useTeams()
  const setResult = (key: string, p: Partial<MatchResult>) =>
    update((s) => {
      const cur: MatchResult = Object.assign({ a: 0, b: 0, w: 0 }, (s.results ?? {})[key])
      return { ...s, results: { ...(s.results ?? {}), [key]: { ...cur, ...p } } }
    })

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} what="chave" />

      <Field label="Título">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>

      <Field label="Número de times">
        <div className="segmented seg-3">
          {([4, 8, 16] as const).map((n) => (
            <button key={n} className={state.size === n ? 'active' : ''} onClick={() => update({ size: n })}>{n}</button>
          ))}
        </div>
      </Field>

      <Field label="Times, um por linha, na ordem dos jogos (1º x 2º, 3º x 4º...)">
        <textarea className="input" rows={Math.min(state.size, 8)} value={state.teams} onChange={(e) => update({ teams: e.target.value })} />
      </Field>

      {teams.length > 0 && (
        <button
          className="btn"
          onClick={() => update({ teams: teams.slice(0, state.size).map((t) => t.name).join('\n'), results: {} })}
        >
          <Icon name="users" size={18} /> Usar os times do cadastro ({Math.min(teams.length, state.size)} de {state.size})
        </button>
      )}

      <p className="muted">Toque no time que venceu. O vencedor avança sozinho para a próxima fase.</p>
      {rounds.map((round, ri) => (
        <div key={ri} className="stack-sm">
          <span className="field-label">{roundName(ri, rounds.length)}</span>
          {round.map((m) => (
            <div key={m.key} className="bk-ctl">
              {(['top', 'bottom'] as const).map((slot, k) => {
                const name = m[slot]
                const win = m.r.w === k + 1
                const scoreKey = k === 0 ? 'a' : 'b'
                return (
                  <div key={slot} className="bk-ctl-row">
                    <button
                      className={`btn grow bk-team ${win ? 'is-win' : ''}`}
                      disabled={!name}
                      onClick={() => setResult(m.key, { w: win ? 0 : ((k + 1) as 1 | 2) })}
                    >
                      {name ?? 'a definir'}
                    </button>
                    <button className="btn icon-btn" onClick={() => setResult(m.key, { [scoreKey]: Math.max(0, m.r[scoreKey] - 1) })} aria-label="Menos">−</button>
                    <b className="stepper-value">{m.r[scoreKey]}</b>
                    <button className="btn icon-btn" onClick={() => setResult(m.key, { [scoreKey]: m.r[scoreKey] + 1 })} aria-label="Mais">+</button>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      ))}
      {champion && <p className="muted">Campeão: <b>{champion}</b></p>}
      <button className="btn danger" onClick={() => update({ results: {} })}>Limpar resultados</button>
    </div>
  )
}
