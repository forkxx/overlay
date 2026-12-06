import type { SyncStore } from './store'

/**
 * Modo sem backend: sincroniza abas do MESMO navegador (BroadcastChannel + localStorage).
 * Útil para testar, ou para usar o painel como "Dock" dentro do próprio OBS.
 */
export function createLocalStore(): SyncStore {
  const PREFIX = 'overlay:'
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('overlay-sync') : null
  const listeners = new Map<string, Set<(v: unknown) => void>>()

  const read = (path: string) => {
    const raw = localStorage.getItem(PREFIX + path)
    return raw ? JSON.parse(raw) : null
  }
  const emit = (path: string, value: unknown) => listeners.get(path)?.forEach((cb) => cb(value))

  channel?.addEventListener('message', (e) => emit(e.data.path, e.data.value))
  window.addEventListener('storage', (e) => {
    if (e.key?.startsWith(PREFIX)) emit(e.key.slice(PREFIX.length), e.newValue ? JSON.parse(e.newValue) : null)
  })

  return {
    mode: 'local',
    subscribe<T>(path: string, cb: (v: T | null) => void) {
      const set = listeners.get(path) ?? new Set()
      set.add(cb as (v: unknown) => void)
      listeners.set(path, set)
      cb(read(path))
      return () => set.delete(cb as (v: unknown) => void)
    },
    async set(path, value) {
      localStorage.setItem(PREFIX + path, JSON.stringify(value))
      emit(path, value)
      channel?.postMessage({ path, value })
    },
    subscribeServerOffset(cb) {
      cb(0)
      return () => {}
    },
  }
}
