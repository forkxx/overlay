import { useState } from 'react'
import { asList, uid } from '../modules/types'
import { useSynced } from '../sync/hooks'
import { roomData } from '../sync/room'
import { useRoom } from '../sync/RoomContext'
import { Icon } from './Icon'
import { moveTo, RowTools } from './ListTools'

/** Time cadastrado uma vez e usado no Placar, Versus, Tabela e Chave. */
export interface SavedTeam {
  id: string
  name: string
  /** sigla (até 4 letras) */
  tag: string
  color: string
  logoUrl: string
}

const COLORS = ['#3b82f6', '#ef4444', '#30a46c', '#f5a524', '#a855f7', '#ec4899', '#14b8a6', '#64748b']

export function useTeams() {
  const { room } = useRoom()
  const { value, set, loaded } = useSynced<SavedTeam[]>(room ? roomData(room, 'times') : null, [])
  return { teams: asList<SavedTeam>(value), setTeams: set, loaded }
}

/** Aba "Times": cadastro com nome, sigla, cor e logo. */
export function TeamsTab() {
  const { teams, setTeams } = useTeams()
  const [name, setName] = useState('')
  const patch = (i: number, p: Partial<SavedTeam>) => setTeams(teams.map((t, j) => (j === i ? { ...t, ...p } : t)))
  const add = () => {
    const n = name.trim()
    if (!n) return
    setTeams([...teams, { id: uid(), name: n, tag: '', color: COLORS[teams.length % COLORS.length], logoUrl: '' }])
    setName('')
  }

  return (
    <div className="stack">
      <p className="muted">
        Cadastre cada time uma vez. Depois, no Placar, Versus, Tabela e Chave é só escolher na lista em vez de digitar de novo.
      </p>
      <div className="stack-sm">
        {teams.map((t, i) => (
          <div key={t.id} className="sub-card stack-sm" data-sort-row style={{ borderColor: t.color }}>
            <div className="list-row">
              <input type="color" className="color" value={t.color} onChange={(e) => patch(i, { color: e.target.value })} aria-label="Cor" />
              <input className="input grow" value={t.name} onChange={(e) => patch(i, { name: e.target.value })} aria-label="Nome do time" />
              <RowTools
                index={i}
                count={teams.length}
                onMoveTo={(to) => setTeams(moveTo(teams, i, to))}
                onRemove={() => setTeams(teams.filter((_, j) => j !== i))}
              />
            </div>
            <div className="row">
              <input
                className="input"
                style={{ maxWidth: 110 }}
                maxLength={4}
                placeholder="Sigla"
                value={t.tag}
                onChange={(e) => patch(i, { tag: e.target.value.toUpperCase() })}
                aria-label="Sigla"
              />
              <input
                className="input grow"
                placeholder="Logo (link da imagem, opcional)"
                value={t.logoUrl}
                onChange={(e) => patch(i, { logoUrl: e.target.value.trim() })}
                aria-label="Logo"
              />
            </div>
          </div>
        ))}
        {teams.length === 0 && <p className="muted small">Nenhum time ainda.</p>}
        <form className="row" onSubmit={(e) => { e.preventDefault(); add() }}>
          <input className="input grow" placeholder="Nome do time" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn primary" type="submit"><Icon name="plus" size={18} /> Adicionar</button>
        </form>
      </div>
    </div>
  )
}

/** Lista para escolher um time do cadastro. Some se o cadastro está vazio. */
export function TeamPicker({ onPick, label = 'Escolher do cadastro de times' }: { onPick: (t: SavedTeam) => void; label?: string }) {
  const { teams } = useTeams()
  if (teams.length === 0) return null
  return (
    <select
      className="input team-picker"
      value=""
      aria-label={label}
      onChange={(e) => {
        const t = teams.find((x) => x.id === e.target.value)
        if (t) onPick(t)
      }}
    >
      <option value="">{label}…</option>
      {teams.map((t) => (
        <option key={t.id} value={t.id}>
          {t.name}
          {t.tag ? ` (${t.tag})` : ''}
        </option>
      ))}
    </select>
  )
}
