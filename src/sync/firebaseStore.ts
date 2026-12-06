import { initializeApp, type FirebaseOptions } from 'firebase/app'
import { getDatabase, onDisconnect, onValue, ref, remove, runTransaction, set } from 'firebase/database'
import type { SyncStore } from './store'

export function createFirebaseStore(config: FirebaseOptions): SyncStore {
  const app = initializeApp(config)
  const db = getDatabase(app)

  return {
    mode: 'firebase',
    subscribe(path, cb) {
      return onValue(ref(db, path), (snap) => cb(snap.exists() ? snap.val() : null))
    },
    async set(path, value) {
      await set(ref(db, path), value)
    },
    async remove(path) {
      await remove(ref(db, path))
    },
    async transaction(path, fn) {
      const res = await runTransaction(ref(db, path), (cur) => fn(cur ?? null), { applyLocally: false })
      return res.committed
    },
    removeOnDisconnect(path) {
      onDisconnect(ref(db, path)).remove().catch(() => {})
    },
    subscribeServerOffset(cb) {
      return onValue(ref(db, '.info/serverTimeOffset'), (snap) => cb(Number(snap.val()) || 0))
    },
  }
}
