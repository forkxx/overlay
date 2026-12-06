import { MODULES } from '../modules/registry'
import { mergeDefaults } from './hooks'
import { roomPath } from './room'
import { getStore, type Unsubscribe } from './store'

/**
 * Guarda o estado atual de todos os overlays da sala fora do React.
 * É usado por quem age sem tela: atalhos de teclado, comandos do Stream Deck e automações.
 */
export class RoomEngine {
  private states = new Map<string, unknown>()
  private loadedIds = new Set<string>()
  private offset = 0
  private unsubs: Unsubscribe[] = []
  private waiters: (() => void)[] = []

  constructor(readonly room: string) {
    const store = getStore()
    for (const m of MODULES) {
      this.states.set(m.id, m.defaults)
      this.unsubs.push(
        store.subscribe<object>(roomPath(room, m.id), (v) => {
          this.states.set(m.id, mergeDefaults(m.defaults as object, v))
          this.loadedIds.add(m.id)
          if (this.loaded) this.waiters.splice(0).forEach((f) => f())
        }),
      )
    }
    this.unsubs.push(store.subscribeServerOffset((o) => (this.offset = o)))
  }

  get loaded() {
    return this.loadedIds.size >= MODULES.length
  }

  /** Espera os estados chegarem do servidor (no máximo alguns segundos). */
  ready(timeoutMs = 6000): Promise<void> {
    if (this.loaded) return Promise.resolve()
    return new Promise((res) => {
      this.waiters.push(res)
      setTimeout(res, timeoutMs)
    })
  }

  now = () => Date.now() + this.offset

  get<T>(id: string): T {
    return this.states.get(id) as T
  }

  update<T>(id: string, fn: (s: T) => T): Promise<void> {
    const next = fn(this.get<T>(id))
    this.states.set(id, next)
    return getStore().set(roomPath(this.room, id), next)
  }

  dispose() {
    this.unsubs.forEach((u) => u())
  }
}

const engines = new Map<string, RoomEngine>()

/** Um motor por sala, compartilhado pela página inteira. */
export function getEngine(room: string) {
  let e = engines.get(room)
  if (!e) {
    e = new RoomEngine(room)
    engines.set(room, e)
  }
  return e
}
