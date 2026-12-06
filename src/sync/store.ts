import { readFirebaseConfig } from './config'
import { createFirebaseStore } from './firebaseStore'
import { createLocalStore } from './localStore'

export type Unsubscribe = () => void

export interface SyncStore {
  /** 'firebase' sincroniza entre aparelhos; 'local' só dentro do mesmo navegador */
  mode: 'firebase' | 'local'
  subscribe<T>(path: string, cb: (value: T | null) => void): Unsubscribe
  set<T>(path: string, value: T): Promise<void>
  remove(path: string): Promise<void>
  /**
   * Lê e grava de uma vez só (sem dois aparelhos se atropelarem).
   * `fn` devolve o novo valor, ou undefined para não mudar nada. Resolve true se gravou.
   */
  transaction<T>(path: string, fn: (current: T | null) => T | undefined): Promise<boolean>
  /** Apaga `path` sozinho quando esta página fechar ou perder a conexão. */
  removeOnDisconnect(path: string): void
  /** diferença (ms) entre o relógio do servidor e o deste aparelho */
  subscribeServerOffset(cb: (offsetMs: number) => void): Unsubscribe
}

let store: SyncStore | null = null

export function getStore(): SyncStore {
  if (!store) {
    const config = readFirebaseConfig()
    store = config ? createFirebaseStore(config) : createLocalStore()
  }
  return store
}

/** Endereço do banco (para o Stream Deck mandar comandos). Null no modo local. */
export function databaseUrl(): string | null {
  const url = readFirebaseConfig()?.databaseURL
  return url ? url.replace(/\/+$/, '') : null
}
