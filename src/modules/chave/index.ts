import type { ModuleDef } from '../types'
import { BracketControl } from './Control'
import { BracketOverlay } from './Overlay'

export interface MatchResult {
  a: number
  b: number
  /** 0 = sem vencedor, 1 = time de cima, 2 = time de baixo */
  w: 0 | 1 | 2
}

/** Raças do Warcraft III, mostradas antes do nome. */
export type Race = 'hu' | 'orc' | 'ne' | 'ud' | 'rnd'

export const RACES: { id: Race; name: string; file: string }[] = [
  { id: 'hu', name: 'Humano', file: 'humano' },
  { id: 'orc', name: 'Orc', file: 'orc' },
  { id: 'ne', name: 'Elfo Noturno', file: 'elfo-noturno' },
  { id: 'ud', name: 'Morto-vivo', file: 'morto-vivo' },
  { id: 'rnd', name: 'Aleatório', file: 'aleatorio' },
]

export const raceIcon = (r: Race) => {
  const file = RACES.find((x) => x.id === r)?.file
  return file ? `${import.meta.env.BASE_URL}icons/racas/${file}.png` : null
}

/** Chave segura para o Firebase (que não aceita . # $ / [ ] nas chaves). */
export const raceKey = (name: string) => encodeURIComponent(name).replace(/\./g, '%2E')

export type BracketMode = 'single' | 'double'
export type BracketView = 'all' | 'winners' | 'losers'

export interface BracketState {
  visible: boolean
  title: string
  /** número de jogadores/times, de 2 a 32 (quem sobra para fechar a chave passa direto) */
  size: number
  /** um time por linha, na ordem dos confrontos (1x2, 3x4...) */
  teams: string
  /** chave do jogo: "rodada-jogo" na winners (ex.: "0-1"), "L<rodada>-<jogo>" na losers, "GF" e "GF2" */
  results: Record<string, MatchResult>
  /** eliminação simples ou dupla (com losers bracket) */
  mode?: BracketMode
  /** dupla: se quem veio da losers vencer a grande final, joga-se mais uma */
  reset?: boolean
  /** dupla: qual parte aparece na tela */
  view?: BracketView
  /** mostra a raça do Warcraft III antes do nome */
  showRaces?: boolean
  /** brasas subindo no fundo (ligado se não definido) */
  embers?: boolean
  /** efeito: linha acende quando alguém avança (ligado se não definido) */
  fxLines?: boolean
  /** efeito: placar rola quando muda (ligado se não definido) */
  fxRoll?: boolean
  /** jogo que está acontecendo agora (chave do jogo), com borda pulsando */
  live?: string
  /** mostra a bandeira do país entre a raça e o nome */
  showFlags?: boolean
  /** país de cada jogador (código como "br"), pelo nome passado por raceKey */
  flags?: Record<string, string>
  /** raça de cada jogador, pelo nome (passado por raceKey) */
  races?: Record<string, Race>
  /** fundo de pontinhos (id de BRACKET_BGS); vazio = fundo padrão */
  bg?: string
}

/** Fundos de pontinhos da chave. Cada um tem a classe .bkbg-<id> no CSS, que também troca a cor de destaque. */
export const BRACKET_BGS: { id: string; name: string; desc: string }[] = [
  { id: 'grafite', name: 'Grafite limpo', desc: 'Pontinhos brancos discretos sumindo nas bordas' },
  { id: 'ciano', name: 'Ciano holográfico', desc: 'Degradê ciano com luz vindo de cima' },
  { id: 'esmeralda', name: 'Esmeralda', desc: 'Pontinhos verdes em cantos opostos' },
  { id: 'ouro', name: 'Ouro sobe', desc: 'Pontinhos dourados subindo, brilho de troféu' },
  { id: 'tunel', name: 'Azul túnel', desc: 'Pontinhos azuis com foco limpo no centro' },
  { id: 'arena', name: 'Holofote de arena', desc: 'Feixe vermelho iluminando o meio' },
  { id: 'halftone', name: 'Halftone', desc: 'Retícula nos cantos com toque amarelo' },
  { id: 'terminal', name: 'Terminal', desc: 'Pontinhos lima descendo devagar' },
]

export const bracketBg = (id?: string) => (id && BRACKET_BGS.some((b) => b.id === id) ? id : '')

export const MIN_SIZE = 2
export const MAX_SIZE = 32

export const bracket: ModuleDef<BracketState> = {
  id: 'chave',
  name: 'Chave',
  icon: 'bracket',
  description: 'Chave de eliminatória até 32, com ou sem losers bracket',
  defaults: {
    visible: false,
    title: 'Campeonato',
    size: 8,
    teams: 'Time 1\nTime 2\nTime 3\nTime 4\nTime 5\nTime 6\nTime 7\nTime 8',
    results: {},
    mode: 'single',
    reset: false,
    view: 'all',
    showRaces: false,
    races: {},
    embers: true,
    showFlags: false,
    flags: {},
    fxLines: true,
    fxRoll: true,
    live: '',
    bg: '',
  },
  Control: BracketControl,
  Overlay: BracketOverlay,
}

/** Lugar vazio de quem passa direto (folga). */
export const BYE = false
/** nome do jogador, null = ainda a definir, false = folga (ninguém) */
export type Slot = string | null | false

export interface MatchView {
  key: string
  top: Slot
  bottom: Slot
  r: MatchResult
  /** jogo sem disputa: alguém passou direto ou não há ninguém */
  auto: boolean
}

export interface RoundView {
  name: string
  matches: MatchView[]
  /** como os vencedores seguem: dois jogos viram um (pair) ou um para um (straight) */
  feed: 'pair' | 'straight' | 'none'
}

export interface BracketData {
  mode: BracketMode
  winners: RoundView[]
  losers: RoundView[]
  /** grande final e, se houver, o jogo extra */
  finals: RoundView[]
  champion: string | null
  /** total de lugares da chave (potência de 2) */
  slots: number
}

const EMPTY: MatchResult = { a: 0, b: 0, w: 0 }

export const clampSize = (n: unknown) => {
  const v = Math.round(Number(n))
  return Number.isFinite(v) ? Math.min(MAX_SIZE, Math.max(MIN_SIZE, v)) : 8
}

/** Monta a primeira rodada: os jogadores na ordem e as folgas espalhadas pela chave. */
function firstSlots(names: string[], size: number): Slot[] {
  let p = 2
  while (p < size) p *= 2
  const matches = p / 2
  const byes = p - size
  const byeMatch = new Set<number>()
  for (let i = 0; i < byes; i++) byeMatch.add(Math.floor((i * matches) / byes))
  const slots: Slot[] = []
  let n = 0
  const next = () => names[n++] || null
  for (let m = 0; m < matches; m++) {
    if (byeMatch.has(m)) slots.push(next(), BYE)
    else slots.push(next(), next())
  }
  return slots
}

/** Monta a chave inteira: quem joga contra quem, quem venceu e quem caiu. */
export function buildBracket(s: BracketState): BracketData {
  const size = clampSize(s.size)
  const mode: BracketMode = s.mode === 'double' ? 'double' : 'single'
  const names = (s.teams ?? '').split('\n').map((t) => t.trim())
  const results = s.results ?? {}

  const play = (key: string, top: Slot, bottom: Slot) => {
    const r = { ...EMPTY, ...results[key] }
    let win: Slot = null
    let lose: Slot = null
    const auto = top === BYE || bottom === BYE
    if (top === BYE && bottom === BYE) win = lose = BYE
    else if (bottom === BYE) [win, lose] = [top, BYE]
    else if (top === BYE) [win, lose] = [bottom, BYE]
    else if (top && bottom && r.w) [win, lose] = r.w === 1 ? [top, bottom] : [bottom, top]
    return { m: { key, top, bottom, r, auto } as MatchView, win, lose }
  }

  // Winners (ou a chave toda, na eliminação simples)
  const winners: RoundView[] = []
  const dropped: Slot[][] = []
  let slots = firstSlots(names, size)
  const total = slots.length
  for (let r = 0; slots.length > 1; r++) {
    const round: MatchView[] = []
    const next: Slot[] = []
    const lost: Slot[] = []
    for (let m = 0; m < slots.length / 2; m++) {
      const g = play(`${r}-${m}`, slots[m * 2], slots[m * 2 + 1])
      round.push(g.m)
      next.push(g.win)
      lost.push(g.lose)
    }
    winners.push({ name: '', matches: round, feed: next.length > 1 ? 'pair' : 'straight' })
    dropped.push(lost)
    slots = next
  }
  const wChamp = slots[0]
  const k = winners.length
  winners.forEach((round, i) => {
    round.name = mode === 'single' ? roundName(i, k) : i === k - 1 ? 'Final da winners' : `Winners · ${roundName(i, k)}`
  })

  if (mode === 'single') {
    return { mode, winners, losers: [], finals: [], champion: wChamp || null, slots: total }
  }

  // Losers: os perdedores da 1ª rodada se enfrentam; depois, a cada rodada da winners,
  // quem cai encara quem sobrou na losers, e os vencedores se enfrentam entre si.
  const losers: RoundView[] = []
  let li = 0
  const lbRound = (pairs: [Slot, Slot][], feed: RoundView['feed']) => {
    const round: MatchView[] = []
    const next: Slot[] = []
    pairs.forEach(([a, b], m) => {
      const g = play(`L${li}-${m}`, a, b)
      round.push(g.m)
      next.push(g.win)
    })
    losers.push({ name: `Losers · Rodada ${li + 1}`, matches: round, feed })
    li++
    return next
  }
  let lChamp: Slot
  if (k === 1) {
    lChamp = dropped[0][0]
  } else {
    const first = dropped[0]
    let cur = lbRound(
      Array.from({ length: first.length / 2 }, (_, i) => [first[i * 2], first[i * 2 + 1]] as [Slot, Slot]),
      'straight',
    )
    for (let r = 1; r < k; r++) {
      // inverte a ordem de quem cai, em rodadas alternadas, para evitar revanche cedo
      const drops = r % 2 === 1 ? [...dropped[r]].reverse() : dropped[r]
      const last = r === k - 1
      cur = lbRound(cur.map((c, i) => [drops[i], c] as [Slot, Slot]), last ? 'none' : cur.length > 1 ? 'pair' : 'straight')
      if (!last) {
        const c = cur
        cur = lbRound(Array.from({ length: c.length / 2 }, (_, i) => [c[i * 2], c[i * 2 + 1]] as [Slot, Slot]), 'straight')
      }
    }
    lChamp = cur[0]
    losers[losers.length - 1].name = 'Final da losers'
  }

  const finals: RoundView[] = []
  const gf = play('GF', wChamp, lChamp)
  finals.push({ name: 'Grande final', matches: [gf.m], feed: 'straight' })
  let champion: Slot = gf.win
  if (s.reset && gf.win && gf.m.r.w === 2) {
    const g2 = play('GF2', wChamp, lChamp)
    finals.push({ name: 'Final · jogo extra', matches: [g2.m], feed: 'straight' })
    champion = g2.win
  }
  return { mode, winners, losers, finals, champion: champion || null, slots: total }
}

/** Compatibilidade: só a winners (ou a chave simples) e o campeão. */
export function buildRounds(s: BracketState) {
  const b = buildBracket(s)
  return { rounds: b.winners.map((r) => r.matches), champion: b.champion }
}

export function roundName(index: number, total: number) {
  const fromEnd = total - 1 - index
  return ['Final', 'Semifinal', 'Quartas', 'Oitavas'][fromEnd] ?? `Rodada ${index + 1}`
}
