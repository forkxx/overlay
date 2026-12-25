import type { RoomEngine } from '../../sync/engine'
import { roomData } from '../../sync/room'
import { getStore } from '../../sync/store'
import type { ScoreboardState } from '../scoreboard'
import type { BolaoState } from './index'
import { monthKey, phaseOf, settle, undoSettle, wordsFor, TEST_PREFIX, type BolaoData, type Round, type Side, type SideId } from './logic'

export const bolaoPath = (room: string) => roomData(room, 'bolao')

/** Lados com o nome e a cor do Placar, se for o caso. */
export function sidesOf(s: BolaoState, sb: ScoreboardState): { a: Side; b: Side } {
  if (!s.fromScoreboard) return { a: s.a, b: s.b }
  return {
    a: { ...s.a, name: sb.left.name, color: sb.left.color },
    b: { ...s.b, name: sb.right.name, color: sb.right.color },
  }
}

/**
 * Muda os dados do bolão de uma vez só. `fn` devolve null para não mudar nada.
 * Quando o valor ainda não chegou do servidor, o Firebase chama com null e depois repete com o certo.
 */
async function change(e: RoomEngine, fn: (d: BolaoData) => BolaoData | null) {
  await getStore().transaction<BolaoData | null>(bolaoPath(e.room), (cur) => {
    const next = fn(cur ?? {})
    return next ?? (cur ? undefined : null)
  })
}

export async function openRound(e: RoomEngine) {
  const s = e.get<BolaoState>('bolao')
  const now = e.now()
  const { a, b } = sidesOf(s, e.get<ScoreboardState>('placar'))
  const [wa, wb] = wordsFor(a, b)
  const secs = Number(s.secs) || 0
  const round: Round = {
    id: 'r' + now.toString(36),
    mes: monthKey(now),
    status: 'aberta',
    openedAt: now,
    ...(secs > 0 ? { closeAt: now + secs * 1000 } : {}),
    title: s.title,
    command: s.command.trim() || '!palpite',
    start: Math.max(10, Math.floor(Number(s.start)) || 1000),
    a: { ...a, word: wa },
    b: { ...b, word: wb },
  }
  await change(e, (d) => {
    const p = phaseOf(d.rodada, now)
    if (p === 'aberta' || p === 'fechada') return null
    // os palpites da rodada anterior já foram pagos
    const { palpites: _palpites, ultimo: _ultimo, ...rest } = d
    return { ...rest, rodada: round }
  })
  await e.update<BolaoState>('bolao', (x) => ({ ...x, visible: true, view: 'bolao' }))
}

export function closeRound(e: RoomEngine) {
  const now = e.now()
  return change(e, (d) => (d.rodada && phaseOf(d.rodada, now) === 'aberta' ? { ...d, rodada: { ...d.rodada, status: 'fechada', closedAt: now } } : null))
}

export function setWinner(e: RoomEngine, side: SideId) {
  return change(e, (d) => settle(d, side, e.now()))
}

export function undoWinner(e: RoomEngine) {
  return change(e, undoSettle)
}

/** Anula a rodada: ninguém ganha nem perde. */
export function cancelRound(e: RoomEngine) {
  return change(e, (d) => {
    const p = phaseOf(d.rodada, e.now())
    return d.rodada && (p === 'aberta' || p === 'fechada') ? { ...d, rodada: { ...d.rodada, status: 'anulada' } } : null
  })
}

export function resetMonth(room: string, mes: string) {
  return getStore().remove(`${bolaoPath(room)}/pontos/${mes}`)
}

/** Palpites de mentira para ver o overlay funcionando. Não entram no ranking. */
export async function addTestBets(room: string, r: Round, now: number) {
  const names = ['Ana', 'Bruno', 'Carla', 'Diego', 'Edu', 'Fernanda', 'Gui', 'Helena']
  await Promise.all(
    names.map((n) => {
      const id = Math.random().toString(36).slice(2, 8)
      const v = 50 * Math.ceil(Math.random() * 10)
      return getStore().set(`${bolaoPath(room)}/palpites/${r.id}/${TEST_PREFIX}${id}`, { n: `${n} (teste)`, s: Math.random() < 0.6 ? 'a' : 'b', v, t: now })
    }),
  )
}
