import type { RoomEngine } from '../../sync/engine'
import { getStore } from '../../sync/store'
import type { ChatMsg } from '../bolao/chat'
import type { FilaState } from './index'
import { argsOf, readPlayer, type FilaData } from './logic'
import { filaPath, isFull, putPlayer, removePlayer } from './ops'
import { loadRanking } from './topbr'

/** Recebe as mensagens do chat (lidas em bolao/reader.ts) e põe ou tira gente da fila. */
export function createFilaReader(room: string, e: RoomEngine) {
  let data: FilaData | null = null
  const stop = getStore().subscribe<FilaData>(filaPath(room), (d) => (data = d))

  const join = async (m: ChatMsg, args: string, at: number) => {
    const { game, max } = e.get<FilaState>('fila')
    const idx = await loadRanking(game)
    // a fila pode ter mudado enquanto o ranking carregava
    if (!data?.aberta || data.agora?.key === m.key) return
    const prev = data.lista?.[m.key]
    if (!prev && isFull(data, max)) return
    // escrever de novo corrige os dados sem perder o lugar
    await putPlayer(room, m.key, { ...readPlayer(args, m.name, game, idx), c: m.name, o: prev?.o ?? at })
  }

  // uma mensagem por vez: um !sair logo depois do !jogar precisa valer
  let line: Promise<unknown> = Promise.resolve()
  const enqueue = (fn: () => Promise<unknown>) => (line = line.then(fn).catch((err) => console.warn('[overlay] fila', err)))

  const onMsg = (m: ChatMsg) => {
    const s = e.get<FilaState>('fila')
    const args = argsOf(m.text, s.command)
    if (args !== null) {
      const at = m.at ?? e.now()
      if (data?.aberta && at >= (data.abertaEm ?? 0)) enqueue(() => join(m, args, at))
    } else if (argsOf(m.text, s.leave) !== null) {
      enqueue(async () => data?.lista?.[m.key] && removePlayer(room, m.key))
    }
  }
  return { onMsg, stop }
}
