/** Regras do bolão (sem tela e sem rede, para dar para testar): palpites, saldos e pagamento. */

export type SideId = 'a' | 'b'
export const SIDES: SideId[] = ['a', 'b']

export interface Side {
  name: string
  /** o que o espectador digita; vazio = o próprio nome */
  word: string
  color: string
}

export interface Round {
  id: string
  /** mês do ranking (2026-12), fixado ao abrir */
  mes: string
  status: 'aberta' | 'fechada' | 'fim' | 'anulada'
  openedAt: number
  /** fecha sozinho neste horário */
  closeAt?: number
  /** fechado à mão */
  closedAt?: number
  title: string
  command: string
  start: number
  a: Side
  b: Side
  winner?: SideId
}

export interface Bet {
  n: string
  s: SideId
  v: number
  t: number
}

export interface Wallet {
  n: string
  p: number
}

/** Tudo que fica em salas/<sala>/bolao */
export interface BolaoData {
  rodada?: Round
  palpites?: Record<string, Record<string, Bet>>
  pontos?: Record<string, Record<string, Wallet>>
  /** quanto cada um ganhou ou perdeu na última rodada paga (para poder desfazer) */
  ultimo?: { id: string; mes: string; d?: Record<string, number> }
}

/** Palpites de teste (botão do painel) usam este prefixo e nunca entram no ranking. */
export const TEST_PREFIX = 'x_'

export function monthKey(ms: number) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function closeTime(r: Round) {
  return Math.min(r.closedAt ?? Infinity, r.closeAt ?? Infinity)
}

export type Phase = 'nada' | 'aberta' | 'fechada' | 'fim' | 'anulada'

/** Fase de verdade agora (o tempo pode ter acabado sem ninguém apertar Fechar). */
export function phaseOf(r: Round | undefined | null, now: number): Phase {
  if (!r) return 'nada'
  if (r.status === 'aberta' && now >= closeTime(r)) return 'fechada'
  return r.status
}

/** "Vermelhão!" -> "vermelhao" */
export function norm(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

/** Palavras de cada lado para o chat. Se faltarem ou forem iguais, viram 1 e 2. */
export function wordsFor(a: Side, b: Side): [string, string] {
  const wa = norm(a.word || a.name)
  const wb = norm(b.word || b.name)
  return wa && wb && wa !== wb ? [wa, wb] : ['1', '2']
}

export type Amount = number | 'tudo' | 'metade'

function parseAmount(tok: string): Amount | null {
  const t = tok.toLowerCase()
  if (t === 'tudo' || t === 'all') return 'tudo'
  if (t === 'metade') return 'metade'
  const k = /^(\d{1,6})k$/.exec(t)
  if (k) return Number(k[1]) * 1000
  if (!/^\d{1,9}$/.test(t) && !/^\d{1,3}([.,]\d{3})+$/.test(t)) return null
  return Number(t.replace(/[.,]/g, ''))
}

export const DEFAULT_BET = 100

/** Lê "!palpite azul 200". Aceita o valor antes ou depois, "tudo", "metade", "1k" e 1 ou 2 no lugar do nome. */
export function parseBet(text: string, r: Pick<Round, 'command' | 'a' | 'b'>): { side: SideId; amount: Amount } | null {
  // a Twitch acrescenta um caractere invisível em mensagens repetidas
  const toks = text.replace(/[\u200b-\u200d\u2060\ufeff]|\udb40[\udc00-\udfff]/g, '').trim().split(/\s+/)
  if (toks.length < 2 || toks[0].toLowerCase() !== r.command.trim().toLowerCase()) return null
  const rest = toks.slice(1)
  const [wa, wb] = wordsFor(r.a, r.b)
  const sideOf = (parts: string[]): SideId | null => {
    const w = norm(parts.join(''))
    if (!w) return null
    const isA = w === wa || w === norm(r.a.name)
    const isB = w === wb || w === norm(r.b.name)
    if (isA !== isB) return isA ? 'a' : 'b'
    return w === '1' ? 'a' : w === '2' ? 'b' : null
  }
  const whole = sideOf(rest)
  if (whole) return { side: whole, amount: DEFAULT_BET }
  if (rest.length < 2) return null
  const tries: [string[], string][] = [
    [rest.slice(0, -1), rest[rest.length - 1]],
    [rest.slice(1), rest[0]],
  ]
  for (const [name, val] of tries) {
    const amount = parseAmount(val)
    const side = sideOf(name)
    if (side && amount !== null) return amount === 0 ? null : { side, amount }
  }
  return null
}

export function balanceOf(d: BolaoData | null | undefined, r: Round, key: string) {
  return d?.pontos?.[r.mes]?.[key]?.p ?? r.start
}

/** Quem pede mais do que tem aposta tudo. */
export function resolveAmount(a: Amount, balance: number) {
  const v = a === 'tudo' ? balance : a === 'metade' ? Math.ceil(balance / 2) : a
  return Math.max(0, Math.min(balance, Math.floor(v)))
}

export function betsOf(d: BolaoData | null | undefined): Record<string, Bet> {
  return (d?.rodada && d.palpites?.[d.rodada.id]) || {}
}

export function totals(bets: Record<string, Bet>) {
  const sum = { a: 0, b: 0 }
  const count = { a: 0, b: 0 }
  for (const x of Object.values(bets)) {
    if (!x || (x.s !== 'a' && x.s !== 'b')) continue
    sum[x.s] += x.v
    count[x.s]++
  }
  const all = sum.a + sum.b
  const pctA = all ? Math.round((sum.a / all) * 100) : 50
  /** quanto volta para cada ponto apostado, se este lado vencer */
  const odds = (s: SideId) => (sum.a && sum.b ? all / sum[s] : 0)
  return { sum, count, all, pct: { a: pctA, b: 100 - pctA }, odds: { a: odds('a'), b: odds('b') } }
}

/**
 * Lucro de cada um. Quem acertou recebe de volta o que apostou e divide os pontos do outro lado,
 * na proporção do que arriscou: acertar a zebra paga mais. Sem palpites nos dois lados, ninguém ganha nem perde.
 */
export function profits(bets: Record<string, Bet>, winner: SideId): Record<string, number> {
  const { sum } = totals(bets)
  const loser: SideId = winner === 'a' ? 'b' : 'a'
  const out: Record<string, number> = {}
  for (const [k, x] of Object.entries(bets)) {
    if (!sum.a || !sum.b) out[k] = 0
    else out[k] = x.s === winner ? Math.floor((x.v * sum[loser]) / sum[winner]) : -x.v
  }
  return out
}

/** Paga a rodada. Devolve null se ela não estiver esperando um resultado (assim nunca paga duas vezes). */
export function settle(d: BolaoData, winner: SideId, now: number): BolaoData | null {
  const r = d.rodada
  if (!r || phaseOf(r, now) !== 'fechada') return null
  const bets = betsOf(d)
  const gain = profits(bets, winner)
  const month = { ...d.pontos?.[r.mes] }
  const delta: Record<string, number> = {}
  // ninguém fica zerado até o mês virar: sobra sempre 10% do saldo inicial
  const floor = Math.ceil(r.start / 10)
  for (const [k, x] of Object.entries(bets)) {
    if (k.startsWith(TEST_PREFIX)) continue
    const before = balanceOf(d, r, k)
    const after = Math.max(floor, before + gain[k])
    delta[k] = after - before
    month[k] = { n: x.n, p: after }
  }
  return {
    ...d,
    rodada: { ...r, status: 'fim', winner, closedAt: closeTime(r) },
    pontos: { ...d.pontos, [r.mes]: month },
    ultimo: { id: r.id, mes: r.mes, d: delta },
  }
}

/** Desfaz o último pagamento e volta a pedir quem venceu. */
export function undoSettle(d: BolaoData): BolaoData | null {
  const r = d.rodada
  if (!r || r.status !== 'fim' || d.ultimo?.id !== r.id) return null
  const month = { ...d.pontos?.[d.ultimo.mes] }
  for (const [k, v] of Object.entries(d.ultimo.d ?? {})) {
    if (month[k]) month[k] = { ...month[k], p: month[k].p - v }
  }
  const { winner: _winner, ...rest } = r
  const { ultimo: _ultimo, ...data } = d
  return { ...data, rodada: { ...rest, status: 'fechada' }, pontos: { ...d.pontos, [r.mes]: month } }
}

export function ranking(d: BolaoData | null | undefined, mes: string) {
  return Object.entries(d?.pontos?.[mes] ?? {})
    .map(([key, w]) => ({ key, ...w }))
    .sort((x, y) => y.p - x.p || x.n.localeCompare(y.n))
}

export function fmt(n: number) {
  return Math.round(n).toLocaleString('pt-BR')
}
