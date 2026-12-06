import type { ControlProps } from '../types'
import type { ScoreboardState, Team } from './index'
import { Field, Toggle } from '../../components/ui'
import { TeamPicker } from '../../components/Teams'

export function ScoreboardControl({ state, update }: ControlProps<ScoreboardState>) {
  const setTeam = (side: 'left' | 'right', patch: Partial<Team>) =>
    update((s) => ({ ...s, [side]: { ...s[side], ...patch } }))
  const bump = (side: 'left' | 'right', delta: number) =>
    update((s) => ({ ...s, [side]: { ...s[side], score: Math.max(0, s[side].score + delta) } }))

  return (
    <div className="stack">
      <Toggle label="Mostrar na tela" checked={state.visible} onChange={(visible) => update({ visible })} />

      <div className="teams">
        {(['left', 'right'] as const).map((side) => {
          const team = state[side]
          return (
            <div key={side} className="team-card" style={{ borderColor: team.color }}>
              <div className="row">
                <input
                  className="input grow"
                  value={team.name}
                  onChange={(e) => setTeam(side, { name: e.target.value })}
                  aria-label="Nome do time"
                />
                <input
                  type="color"
                  className="color"
                  value={team.color}
                  onChange={(e) => setTeam(side, { color: e.target.value })}
                  aria-label="Cor do time"
                />
              </div>
              <TeamPicker label="Trocar pelo time do cadastro" onPick={(t) => setTeam(side, { name: t.name, color: t.color })} />
              <div className="score-row">
                <button className="btn big" onClick={() => bump(side, -1)} aria-label="Diminuir">−</button>
                <span className="score-value">{team.score}</span>
                <button className="btn big primary" onClick={() => bump(side, 1)} aria-label="Aumentar">+</button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="row wrap">
        <button
          className="btn"
          onClick={() => update((s) => ({ ...s, left: s.right, right: s.left }))}
        >
          ⇄ Inverter lados
        </button>
        <button
          className="btn danger"
          onClick={() =>
            update((s) => ({ ...s, left: { ...s.left, score: 0 }, right: { ...s.right, score: 0 } }))
          }
        >
          Zerar placar
        </button>
      </div>

      <Field label="Título (ex: MD3, Grande Final)">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>

      <Field label="Posição">
        <select
          className="input"
          value={state.position}
          onChange={(e) => update({ position: e.target.value as ScoreboardState['position'] })}
        >
          <option value="top">Topo</option>
          <option value="bottom">Embaixo</option>
        </select>
      </Field>
    </div>
  )
}
