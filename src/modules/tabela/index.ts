import type { ModuleDef } from '../types'
import { asList } from '../types'
import { StandingsControl } from './Control'
import { StandingsOverlay } from './Overlay'

export interface StandingRow {
  id: string
  name: string
  color: string
  w: number
  l: number
  /** pontos manuais (usado quando autoPoints = false) */
  pts: number
}

export interface StandingsState {
  visible: boolean
  title: string
  subtitle: string
  /** quantos primeiros ficam destacados (classificados) */
  qualify: number
  /** pontos = vitórias x pointsPerWin */
  autoPoints: boolean
  pointsPerWin: number
  rows: StandingRow[]
}

export const standings: ModuleDef<StandingsState> = {
  id: 'tabela',
  name: 'Tabela',
  icon: 'table',
  description: 'Classificação de grupo ou liga, ordenada pelos pontos',
  defaults: {
    visible: false,
    title: 'Grupo A',
    subtitle: 'Rodada 1',
    qualify: 2,
    autoPoints: true,
    pointsPerWin: 3,
    rows: [
      { id: 'a', name: 'Time A', color: '#3b82f6', w: 0, l: 0, pts: 0 },
      { id: 'b', name: 'Time B', color: '#ef4444', w: 0, l: 0, pts: 0 },
      { id: 'c', name: 'Time C', color: '#30a46c', w: 0, l: 0, pts: 0 },
      { id: 'd', name: 'Time D', color: '#f5a524', w: 0, l: 0, pts: 0 },
    ],
  },
  Control: StandingsControl,
  Overlay: StandingsOverlay,
}

export function points(s: StandingsState, r: StandingRow) {
  return s.autoPoints ? r.w * s.pointsPerWin : r.pts
}

/** Ordena por pontos, depois mais vitórias, depois menos derrotas. */
export function sortedRows(s: StandingsState) {
  return asList<StandingRow>(s.rows)
    .map((r) => ({ ...r, total: points(s, r) }))
    .sort((a, b) => b.total - a.total || b.w - a.w || a.l - b.l)
}
