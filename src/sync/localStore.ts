import type { SyncStore } from './store'

/**
 * Modo sem backend: sincroniza abas do MESMO navegador (BroadcastChannel + localStorage).
 * Útil para testar, ou para usar o painel como "Dock" dentro do próprio OBS.
 *
 * Os caminhos funcionam como no Firebase: quem assina "salas/x" também recebe
 * as mudanças em "salas/x/comandos/abc" (o valor guardado é uma árvore só por sala).
 */
export function createLocalStore(): SyncStore {
  const PREFIX = 'overlay:'
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('overlay-sync') : null
  const listeners = new Map<string, Set<(v: unknown) => void>>()
  const parts = (p: string) => p.split('/').filter(Boolean)
  /** cada sala (ou caminho de 1 nível) vira uma chave do localStorage */
  const rootOf = (p: string) => parts(p).slice(0, 2).join('/')

  const readRoot = (root: string): unknown => {
    try {
      const raw = localStorage.getItem(PREFIX + root)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }
  const legacy = (path: string) => {
    // versões antigas guardavam cada módulo numa chave própria
    try {
      const raw = localStorage.getItem(PREFIX + path)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }
  const getIn = (tree: unknown, rest: string[]): unknown => {
    let cur = tree
    for (const k of rest) {
      if (!cur || typeof cur !== 'object') return null
      cur = (cur as Record<string, unknown>)[k]
    }
    return cur ?? null
  }
  const setIn = (tree: unknown, rest: string[], value: unknown): unknown => {
    if (rest.length === 0) return value
    const obj = tree && typeof tree === 'object' ? { ...(tree as Record<string, unknown>) } : {}
    const [k, ...more] = rest
    const v = setIn(obj[k], more, value)
    if (v === null || v === undefined) delete obj[k]
    else obj[k] = v
    return Object.keys(obj).length ? obj : null
  }
  const read = (path: string) => {
    const p = parts(path)
    const v = getIn(readRoot(rootOf(path)), p.slice(2))
    return v ?? (p.length > 2 ? legacy(path) : null)
  }
  const emitRoot = (root: string) => {
    for (const [path, set] of listeners) {
      if (rootOf(path) === root) {
        const v = read(path)
        set.forEach((cb) => cb(v))
      }
    }
  }
  const write = (path: string, value: unknown) => {
    const root = rootOf(path)
    const next = setIn(readRoot(root), parts(path).slice(2), value)
    if (next === null) localStorage.removeItem(PREFIX + root)
    else localStorage.setItem(PREFIX + root, JSON.stringify(next))
    emitRoot(root)
    channel?.postMessage({ root })
  }

  channel?.addEventListener('message', (e) => emitRoot(e.data.root))
  window.addEventListener('storage', (e) => {
    if (e.key?.startsWith(PREFIX)) emitRoot(rootOf(e.key.slice(PREFIX.length)))
  })
  const onClose: string[] = []
  window.addEventListener('pagehide', () => onClose.forEach((p) => write(p, null)))

  return {
    mode: 'local',
    subscribe<T>(path: string, cb: (v: T | null) => void) {
      const set = listeners.get(path) ?? new Set()
      set.add(cb as (v: unknown) => void)
      listeners.set(path, set)
      cb(read(path) as T | null)
      return () => set.delete(cb as (v: unknown) => void)
    },
    async set(path, value) {
      write(path, value)
    },
    async remove(path) {
      write(path, null)
    },
    async transaction(path, fn) {
      const next = fn(read(path) as never)
      if (next === undefined) return false
      write(path, next)
      return true
    },
    removeOnDisconnect(path) {
      onClose.push(path)
    },
    subscribeServerOffset(cb) {
      cb(0)
      return () => {}
    },
  }
}
