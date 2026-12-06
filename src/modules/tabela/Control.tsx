import type { ControlProps } from '../types'
import { asList, uid } from '../types'
import { points, type StandingRow, type StandingsState } from './index'
import { Field, Toggle } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { Icon } from '../../components/Icon'
import { TeamPicker, useTeams } from '../../components/Teams'

function Stepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <span className="stepper-label">{label}</span>
      <div className="row">
        <button className="btn icon-btn" onClick={() => onChange(Math.max(0, value - 1))} aria-label={`Menos ${label}`}>−</button>
        <b className="stepper-value">{value}</b>
        <button className="btn icon-btn" onClick={() => onChange(value + 1)} aria-label={`Mais ${label}`}>+</button>
      </div>
    </div>
  )
}

export function StandingsControl({ state, update }: ControlProps<StandingsState>) {
  const rows = asList<StandingRow>(state.rows)
  const setRows = (next: StandingRow[]) => update({ rows: next })
  const patch = (i: number, p: Partial<StandingRow>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r)))
  const { teams } = useTeams()
  const missing = teams.filter((t) => !rows.some((r) => r.name.trim().toLowerCase() === t.name.trim().toLowerCase()))

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} what="tabela" />

      <div className="row wrap">
        <Field label="Título">
          <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
        </Field>
        <Field label="Subtítulo">
          <input className="input" value={state.subtitle} onChange={(e) => update({ subtitle: e.target.value })} />
        </Field>
      </div>

      {rows.map((r, i) => (
        <div key={r.id} className="sub-card stack-sm" style={{ borderColor: r.color }}>
          <div className="list-row">
            <input type="color" className="color" value={r.color} onChange={(e) => patch(i, { color: e.target.value })} aria-label="Cor" />
            <input className="input grow" value={r.name} onChange={(e) => patch(i, { name: e.target.value })} aria-label="Nome do time" />
            <button className="btn icon-btn danger" onClick={() => setRows(rows.filter((_, j) => j !== i))} aria-label="Apagar time">
              <Icon name="trash" size={18} />
            </button>
          </div>
          <div className="row wrap" style={{ gap: 16 }}>
            <Stepper label="V" value={r.w} onChange={(w) => patch(i, { w })} />
            <Stepper label="D" value={r.l} onChange={(l) => patch(i, { l })} />
            {state.autoPoints ? (
              <div className="stepper"><span className="stepper-label">Pts</span><b className="stepper-value">{points(state, r)}</b></div>
            ) : (
              <Stepper label="Pts" value={r.pts} onChange={(pts) => patch(i, { pts })} />
            )}
          </div>
        </div>
      ))}
      <div className="row wrap">
        <button className="btn" onClick={() => setRows([...rows, { id: uid(), name: `Time ${rows.length + 1}`, color: '#7c5cff', w: 0, l: 0, pts: 0 }])}>
          <Icon name="plus" size={18} /> Adicionar time
        </button>
        <button className="btn danger" onClick={() => setRows(rows.map((r) => ({ ...r, w: 0, l: 0, pts: 0 })))}>Zerar tabela</button>
      </div>
      {missing.length > 0 && (
        <div className="row wrap">
          <button
            className="btn"
            onClick={() => setRows([...rows, ...missing.map((t) => ({ id: uid(), name: t.name, color: t.color, w: 0, l: 0, pts: 0 }))])}
          >
            <Icon name="users" size={18} /> Adicionar os {missing.length} times do cadastro
          </button>
          <TeamPicker
            label="Adicionar um time do cadastro"
            onPick={(t) => setRows([...rows, { id: uid(), name: t.name, color: t.color, w: 0, l: 0, pts: 0 }])}
          />
        </div>
      )}

      <Toggle label="Calcular pontos pelas vitórias" checked={state.autoPoints} onChange={(autoPoints) => update({ autoPoints })} />
      <div className="row wrap">
        {state.autoPoints && (
          <Field label="Pontos por vitória">
            <input className="input" type="number" min={1} inputMode="numeric" value={state.pointsPerWin} onChange={(e) => update({ pointsPerWin: Math.max(1, Number(e.target.value) || 1) })} />
          </Field>
        )}
        <Field label="Classificam (destacados)">
          <input className="input" type="number" min={0} inputMode="numeric" value={state.qualify} onChange={(e) => update({ qualify: Math.max(0, Number(e.target.value) || 0) })} />
        </Field>
      </div>
    </div>
  )
}
