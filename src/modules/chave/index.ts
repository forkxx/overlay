import type { ModuleDef } from '../types'
import { BracketControl } from './Control'
import { BracketOverlay } from './Overlay'

export interface MatchResult {
  a: number
  b: number
  /** 0 = sem vencedor, 1 = time de cima, 2 = time de baixo */
  w: 0 | 1 | 2
}

export interface BracketState {
  visible: boolean
  title: string
  size: 4 | 8 | 16
  /** um time por linha, na ordem dos confrontos (1x2, 3x4...) */
  teams: string
  /** chave "rodada-jogo", ex.: "0-1" */
  results: Record<string, MatchResult>
}

export const bracket: ModuleDef<BracketState> = {
  id: 'chave',
  name: 'Chave',
  icon: 'bracket',
  description: 'Chave de eliminatória: quartas, semi e final',
  defaults: {
    visible: false,
    title: 'Campeonato',
    size: 8,
    teams: 'Time 1\nTime 2\nTime 3\nTime 4\nTime 5\nTime 6\nTime 7\nTime 8',
    results: {},
  },
  Control: BracketControl,
  Overlay: BracketOverlay,
}

export interface MatchView {
  key: string
  top: string | null
  bottom: string | null
  r: MatchResult
}

const EMPTY: MatchResult = { a: 0, b: 0, w: 0 }

/** Monta todas as rodadas: quem joga contra quem e quem venceu. */
export function buildRounds(s: BracketState): { rounds: MatchView[][]; champion: string | null } {
  const size = [4, 8, 16].includes(s.size) ? s.size : 8
  const names = s.teams.split('\n').map((t) => t.trim())
  const results = s.results ?? {}
  const rounds: MatchView[][] = []
  let slots: (string | null)[] = Array.from({ length: size }, (_, i) => names[i] || null)
  for (let r = 0; slots.length > 1; r++) {
    const round: MatchView[] = []
    const next: (string | null)[] = []
    for (let m = 0; m < slots.length / 2; m++) {
      const key = `${r}-${m}`
      const res = { ...EMPTY, ...results[key] }
      const top = slots[m * 2]
      const bottom = slots[m * 2 + 1]
      round.push({ key, top, bottom, r: res })
      next.push(res.w === 1 ? top : res.w === 2 ? bottom : null)
    }
    rounds.push(round)
    slots = next
  }
  return { rounds, champion: slots[0] }
}

export function roundName(index: number, total: number) {
  const fromEnd = total - 1 - index
  return ['Final', 'Semifinal', 'Quartas', 'Oitavas'][fromEnd] ?? `Rodada ${index + 1}`
}
