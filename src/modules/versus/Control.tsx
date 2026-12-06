import type { ControlProps } from '../types'
import type { VersusState, VsTeam } from './index'
import { Field, Toggle } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { TeamPicker } from '../../components/Teams'
import { useOtherModule } from '../../sync/RoomContext'
import { scoreboard } from '../scoreboard'

export function VersusControl({ state, update }: ControlProps<VersusState>) {
  const sb = useOtherModule(scoreboard).state
  const setTeam = (side: 'left' | 'right', p: Partial<VsTeam>) => update((s) => ({ ...s, [side]: { ...s[side], ...p } }))

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} what="tela" />

      <Field label="Título">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Field label="Embaixo do VS (ex.: MD3, Mapa 2)">
        <input className="input" value={state.subtitle} onChange={(e) => update({ subtitle: e.target.value })} />
      </Field>

      <Toggle
        label={`Usar nomes e cores do Placar (${sb.left.name} x ${sb.right.name})`}
        checked={state.fromScoreboard}
        onChange={(fromScoreboard) => update({ fromScoreboard })}
      />

      <div className="teams">
        {(['left', 'right'] as const).map((side) => {
          const t = state[side]
          return (
            <div key={side} className="team-card stack-sm" style={{ borderColor: state.fromScoreboard ? sb[side].color : t.color }}>
              {!state.fromScoreboard && (
                <TeamPicker onPick={(x) => setTeam(side, { name: x.name, tag: x.tag, color: x.color, logoUrl: x.logoUrl })} />
              )}
              {state.fromScoreboard && (
                <TeamPicker
                  label="Sigla e logo do cadastro"
                  onPick={(x) => setTeam(side, { tag: x.tag, logoUrl: x.logoUrl })}
                />
              )}
              {!state.fromScoreboard && (
                <div className="row">
                  <input className="input grow" value={t.name} onChange={(e) => setTeam(side, { name: e.target.value })} aria-label="Nome do time" />
                  <input type="color" className="color" value={t.color} onChange={(e) => setTeam(side, { color: e.target.value })} aria-label="Cor" />
                </div>
              )}
              {state.fromScoreboard && <b>{sb[side].name}</b>}
              <input className="input" maxLength={4} placeholder="Sigla (ex.: AZ)" value={t.tag} onChange={(e) => setTeam(side, { tag: e.target.value })} aria-label="Sigla" />
              <input className="input" placeholder="Logo (link, opcional)" value={t.logoUrl} onChange={(e) => setTeam(side, { logoUrl: e.target.value.trim() })} aria-label="Logo" />
            </div>
          )
        })}
      </div>
    </div>
  )
}
