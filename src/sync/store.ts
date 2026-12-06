import { readFirebaseConfig } from './config'
import { createFirebaseStore } from './firebaseStore'
import { createLocalStore } from './localStore'

export type Unsubscribe = () => void

export interface SyncStore {
  /** 'firebase' sincroniza entre aparelhos; 'local' só dentro do mesmo navegador */
  mode: 'firebase' | 'local'
  subscribe<T>(path: string, cb: (value: T | null) => void): Unsubscribe
  set<T>(path: string, value: T): Promise<void>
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
