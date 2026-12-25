/** Regras da fila para jogar (sem tela e sem rede, para dar para testar). */
import { findRanked, nickKey, type RankIndex } from './topbr.ts'

export interface Player {
  /** nome no chat */
  c: string
  /** nick no jogo */
  n: string
  /** raça ou civilização */
  r?: string
  /** pontuação */
  p?: number
  /** achado no Top BR; sem isto, raça e pontos são o que a pessoa disse */
  top?: boolean
  /** ordem na fila (menor = primeiro) */
  o: number
}

export type Queued = Player & { key: string }

/** Tudo que fica em salas/<sala>/fila */
export interface FilaData {
  aberta?: boolean
  /** mensagens de antes disso não entram */
  abertaEm?: number
  lista?: Record<string, Player>
  agora?: Queued
  /** última chamada, para poder desfazer: quem saiu da vez */
  antes?: { chamado: string; saiu?: Queued }
}

export function queueOf(d: FilaData | null | undefined): Queued[] {
  return Object.entries(d?.lista ?? {})
    .map(([key, p]) => ({ ...p, key }))
    .sort((a, b) => a.o - b.o || a.key.localeCompare(b.key))
}

const strip = ({ key: _key, ...p }: Queued): Player => p

/** Tira a pessoa da fila e põe para jogar agora. */
function bring(d: FilaData, next: Queued, saiu?: Queued): FilaData {
  const { [next.key]: _out, ...lista } = d.lista ?? {}
  return { ...d, lista, agora: next, antes: { chamado: next.key, ...(saiu ? { saiu } : {}) } }
}

/** Chama o próximo (ou uma pessoa escolhida). Quem estava jogando sai. */
export function callNext(d: FilaData, key?: string): FilaData | null {
  const q = queueOf(d)
  const next = key ? q.find((x) => x.key === key) : q[0]
  return next ? bring(d, next, d.agora) : null
}

const lastOrder = (d: FilaData, now: number) => Math.max(now, ...queueOf(d).map((x) => x.o + 1))

/** Manda alguém da fila para o fim. */
export function sendToEnd(d: FilaData, key: string, now: number): FilaData | null {
  const p = d.lista?.[key]
  return p ? { ...d, lista: { ...d.lista, [key]: { ...p, o: lastOrder(d, now) } } } : null
}

/** Quem está na vez não apareceu: vai para o fim da fila e o próximo entra. */
export function skipCurrent(d: FilaData, now: number): FilaData | null {
  const cur = d.agora
  if (!cur) {
    const first = queueOf(d)[0]
    return first ? sendToEnd(d, first.key, now) : null
  }
  const next = queueOf(d)[0]
  const lista = { ...d.lista, [cur.key]: { ...strip(cur), o: lastOrder(d, now) } }
  if (next) return bring({ ...d, lista }, next, cur)
  const { agora: _agora, antes: _antes, ...rest } = d
  return { ...rest, lista }
}

/** Acabou a partida e ninguém entra no lugar por enquanto. */
export function finishCurrent(d: FilaData): FilaData | null {
  if (!d.agora) return null
  const { agora: _agora, antes: _antes, ...rest } = d
  return rest
}

/** Desfaz a última chamada: quem foi chamado volta ao lugar dele e quem saiu volta a jogar. */
export function undoCall(d: FilaData): FilaData | null {
  const { agora, antes, ...rest } = d
  if (!agora || !antes || antes.chamado !== agora.key) return null
  const lista = { ...d.lista, [agora.key]: strip(agora) }
  if (antes.saiu) delete lista[antes.saiu.key]
  return { ...rest, lista, ...(antes.saiu ? { agora: antes.saiu } : {}) }
}

/** Jeitos de escrever cada raça no chat, além do nome inteiro. */
const ALIASES: Record<string, string[]> = {
  Humano: ['hu', 'hum', 'human', 'humanos'],
  Orc: ['orcs', 'orco'],
  'Elfo Noturno': ['ne', 'elfo', 'elf', 'nightelf', 'elfos'],
  'Morto-vivo': ['ud', 'undead', 'morto', 'mortovivos'],
  Aleatório: ['rnd', 'random', 'rand', 'rdm'],
  Protoss: ['toss'],
  Terran: ['terrano'],
  Zerg: ['zergs'],
}
const WC3 = ['Humano', 'Orc', 'Elfo Noturno', 'Morto-vivo', 'Aleatório']

function raceOf(word: string, races: string[]) {
  const w = nickKey(word)
  return w ? races.find((r) => nickKey(r) === w || ALIASES[r]?.includes(w)) : undefined
}

export type Info = Pick<Player, 'n' | 'r' | 'p' | 'top'>

/**
 * Lê "nick raça pontos" (tudo opcional, nesta ordem ou com os pontos antes da raça).
 * Quem está no Top BR fica com a pontuação de lá; os outros, com o que escreveram.
 */
export function readPlayer(text: string, chatName: string, game: string, idx: RankIndex | null): Info {
  const toks = text.trim().split(/\s+/).filter(Boolean)
  const races = [...new Set([...(game === 'wc3' ? WC3 : game === 'sc2' ? ['Protoss', 'Terran', 'Zerg'] : []), ...(idx?.races ?? [])])]
  let race: string | undefined
  let points: number | undefined
  // o texto inteiro pode ser um nick com número ou com nome de raça no fim
  if (!findRanked(idx, toks.join(' '))) {
    while (toks.length) {
      const last = toks[toks.length - 1]
      const two = toks.length > 1 && !race ? raceOf(toks.slice(-2).join(' '), races) : undefined
      const one = race ? undefined : raceOf(last, races)
      if (points === undefined && /^\d{3,4}$/.test(last)) {
        points = Number(last)
        toks.pop()
      } else if (two) {
        race = two
        toks.splice(-2)
      } else if (one) {
        race = one
        toks.pop()
      } else break
    }
  }
  const nick = (toks.join(' ') || chatName).slice(0, 25)
  const hit = findRanked(idx, toks.join(' ') || chatName)
  if (hit) {
    const other = race && race !== hit.race ? hit.others?.find((o) => o.race === race) : undefined
    const r = other?.race ?? hit.race ?? race
    return { n: hit.nick.slice(0, 25), p: other?.points ?? hit.points, top: true, ...(r ? { r } : {}) }
  }
  return { n: nick, ...(race ? { r: race } : {}), ...(points !== undefined ? { p: points } : {}) }
}

/** Texto depois do comando, ou null se a mensagem não for esse comando. */
export function argsOf(text: string, command: string): string | null {
  // a Twitch acrescenta um caractere invisível em mensagens repetidas
  const t = text.replace(/[\u200b-\u200d\u2060\ufeff]|\udb40[\udc00-\udfff]/g, '').trim()
  const [first] = t.split(/\s/)
  return command && first.toLowerCase() === command.toLowerCase() ? t.slice(first.length).trim() : null
}

/**
 * Nome que vai para a tela. Um nick digitado que não está no Top BR pode ser qualquer coisa
 * (até ofensa), então na live aparece o nome do chat; o nick fica só no painel.
 */
export function publicName(p: Player) {
  return p.top ? p.n : p.c
}

/** "1.850", ou "~1.850" quando foi a própria pessoa que disse. */
export function pointsText(p: Player) {
  return p.p === undefined ? '' : `${p.top ? '' : '~'}${p.p.toLocaleString('pt-BR')}`
}
