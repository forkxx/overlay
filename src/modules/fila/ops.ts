import type { RoomEngine } from '../../sync/engine'
import { roomData } from '../../sync/room'
import { getStore } from '../../sync/store'
import type { FilaState } from './index'
import { callNext, finishCurrent, queueOf, readPlayer, sendToEnd, skipCurrent, undoCall, type FilaData, type Player } from './logic'
import { loadRanking } from './topbr'

export const filaPath = (room: string) => roomData(room, 'fila')

/** Muda a fila de uma vez só. `fn` devolve null para não mudar nada (veja change em bolao/ops.ts). */
async function change(e: RoomEngine, fn: (d: FilaData) => FilaData | null) {
  await getStore().transaction<FilaData | null>(filaPath(e.room), (cur) => fn(cur ?? {}) ?? (cur ? undefined : null))
}

export async function openQueue(e: RoomEngine) {
  await change(e, (d) => (d.aberta ? null : { ...d, aberta: true, abertaEm: e.now() }))
  await e.update<FilaState>('fila', (s) => ({ ...s, visible: true }))
}

/** Ninguém mais entra, mas quem já está na fila continua. */
export const closeQueue = (e: RoomEngine) => change(e, (d) => (d.aberta ? { ...d, aberta: false } : null))
export const nextPlayer = (e: RoomEngine) => change(e, (d) => callNext(d))
export const callPlayer = (e: RoomEngine, key: string) => change(e, (d) => callNext(d, key))
export const skipPlayer = (e: RoomEngine) => change(e, (d) => skipCurrent(d, e.now()))
export const toEnd = (e: RoomEngine, key: string) => change(e, (d) => sendToEnd(d, key, e.now()))
export const finishPlayer = (e: RoomEngine) => change(e, finishCurrent)
export const undoLast = (e: RoomEngine) => change(e, undoCall)

export const removePlayer = (room: string, key: string) => getStore().remove(`${filaPath(room)}/lista/${key}`)
export const putPlayer = (room: string, key: string, p: Player) => getStore().set(`${filaPath(room)}/lista/${key}`, p)

/** Esvazia a fila, sem mudar se ela está aberta. */
export const clearQueue = (e: RoomEngine) =>
  change(e, ({ lista: _lista, agora: _agora, antes: _antes, ...rest }) => rest)

const newKey = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`

/** Põe alguém pelo painel, com o mesmo texto que vale no chat ("nick raça pontos"). */
export async function addByHand(e: RoomEngine, text: string) {
  const { game } = e.get<FilaState>('fila')
  const info = readPlayer(text, '', game, await loadRanking(game))
  if (!info.n) return
  await putPlayer(e.room, newKey('m'), { ...info, c: info.n, o: e.now() })
}

/** Gente de mentira para ver o overlay funcionando. */
export async function addTestPlayers(e: RoomEngine) {
  const people: Omit<Player, 'o' | 'c'>[] = [
    { n: 'Ana', r: 'Elfo Noturno', p: 1720, top: true },
    { n: 'Bruno', r: 'Orc', p: 1540, top: true },
    { n: 'Carla', r: 'Humano', p: 1300 },
    { n: 'Diego', r: 'Morto-vivo', p: 1890, top: true },
    { n: 'Edu' },
    { n: 'Fernanda', r: 'Aleatório', p: 1410, top: true },
  ]
  const now = e.now()
  await change(e, (d) => {
    const lista = { ...d.lista }
    people.forEach((p, i) => (lista[newKey('x')] = { ...p, n: `${p.n} (teste)`, c: `${p.n} (teste)`, o: now + i }))
    return { ...d, lista }
  })
}

export const isFull = (d: FilaData | null, max: number) => max > 0 && queueOf(d).length >= max
