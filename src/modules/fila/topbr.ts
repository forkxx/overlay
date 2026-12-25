/** Raça e pontuação dos brasileiros, dos dados públicos do Top BR (atualizados a cada poucas horas). */

export type Game = 'wc3' | 'aom' | 'aoe2' | 'aoe4' | 'sc2'

export const GAMES: { id: Game; name: string; unit: string }[] = [
  { id: 'wc3', name: 'Warcraft III', unit: 'MMR' },
  { id: 'aom', name: 'Age of Mythology', unit: 'ELO' },
  { id: 'aoe2', name: 'Age of Empires II', unit: 'ELO' },
  { id: 'aoe4', name: 'Age of Empires IV', unit: 'ELO' },
  { id: 'sc2', name: 'StarCraft II', unit: 'MMR' },
]

export interface Ranked {
  nick: string
  points: number
  race?: string
  /** pontuação com as outras raças (só no Warcraft III) */
  others?: { race: string; points: number }[]
}

export interface RankIndex {
  /** nick -> jogador; null quando mais de um jogador usa o mesmo nick */
  byNick: Map<string, Ranked | null>
  /** BattleTag inteira (Nome#1234) */
  byTag: Map<string, Ranked>
  races: string[]
}

/** "[TAG] Fulano_1" -> "tagfulano1", em qualquer alfabeto */
export function nickKey(s: string) {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

interface Snapshot {
  campos?: string[]
  entradas?: unknown[][]
}

export function buildIndex(snap: Snapshot, profiles: Record<string, [string, unknown?]>): RankIndex {
  const col = (name: string) => (snap.campos ?? []).indexOf(name)
  const [id, elo, race, extras] = ['idExterno', 'elo', 'faccao', 'extras'].map(col)
  const byNick: RankIndex['byNick'] = new Map()
  const byTag: RankIndex['byTag'] = new Map()
  const races = new Set<string>()
  if (id < 0 || elo < 0) throw new Error('formato desconhecido dos dados do Top BR')
  for (const row of snap.entradas ?? []) {
    const key = String(row[id])
    const nick = profiles[key]?.[0] ?? (key.includes('#') ? key.split('#')[0] : '')
    const points = Number(row[elo])
    if (!nick || !Number.isFinite(points)) continue
    const more = (row[extras] as { outrasRacas?: { faccao: string; elo: number }[] } | null)?.outrasRacas
    const p: Ranked = { nick, points }
    if (row[race]) races.add((p.race = String(row[race])))
    if (more?.length) p.others = more.map((o) => ({ race: o.faccao, points: o.elo }))
    p.others?.forEach((o) => races.add(o.race))
    const k = nickKey(nick)
    if (k) byNick.set(k, byNick.has(k) ? null : p)
    if (key.includes('#')) byTag.set(key.toLowerCase(), p)
  }
  return { byNick, byTag, races: [...races] }
}

export function findRanked(idx: RankIndex | null, nick: string): Ranked | null {
  if (!idx) return null
  const n = nick.trim()
  // com a BattleTag inteira só vale a conta exata
  if (/#\d+$/.test(n)) return idx.byTag.get(n.toLowerCase()) ?? null
  return idx.byNick.get(nickKey(n)) ?? null
}

const BASE = 'https://raw.githubusercontent.com/forkxx/top-br/main/dados'
const MAX_AGE = 60 * 60_000
const RETRY = 60_000

async function getJson(path: string) {
  const r = await fetch(`${BASE}/${path}`, { signal: AbortSignal.timeout(10_000) })
  if (!r.ok) throw new Error(`Top BR: ${path} respondeu ${r.status}`)
  return r.json()
}

async function download(game: Game) {
  // o nome do arquivo da última coleta é a data e a hora dela
  const state = await getJson('estado.json')
  const last = String(state[game]?.ultimoSucesso ?? '').slice(0, 13)
  const [snap, profiles] = await Promise.all([getJson(`snapshots/${game}/${last}.json`), getJson(`perfis/${game}.json`)])
  return buildIndex(snap, profiles)
}

const cache = new Map<Game, { until: number; index: Promise<RankIndex | null> }>()

/** Null se o Top BR estiver fora do ar: a fila continua, sem a pontuação. */
export function loadRanking(game: Game): Promise<RankIndex | null> {
  const hit = cache.get(game)
  if (hit && Date.now() < hit.until) return hit.index
  const entry = { until: Date.now() + MAX_AGE, index: Promise.resolve<RankIndex | null>(null) }
  entry.index = download(game).catch((err) => {
    console.warn('[overlay] ranking da fila', err)
    entry.until = Date.now() + RETRY
    // melhor os dados de uma hora atrás do que nenhum
    return hit?.index ?? null
  })
  cache.set(game, entry)
  return entry.index
}
