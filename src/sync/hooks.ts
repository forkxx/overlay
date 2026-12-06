import { useCallback, useEffect, useRef, useState } from 'react'
import type { ModuleDef } from '../modules/types'
import { roomPath } from './room'
import { getStore } from './store'

export function mergeDefaults<T extends object>(defaults: T, remote: Partial<T> | null): T {
  if (!remote) return defaults
  const out: Record<string, unknown> = { ...(defaults as Record<string, unknown>) }
  // O Firebase não guarda listas vazias: se a sala já existe e a lista sumiu, ela está vazia
  // (e não deve voltar para a lista de exemplo).
  for (const [k, d] of Object.entries(defaults as Record<string, unknown>)) {
    if (Array.isArray(d) && !(k in remote)) out[k] = []
  }
  for (const [k, v] of Object.entries(remote)) {
    const d = (defaults as Record<string, unknown>)[k]
    out[k] =
      d && typeof d === 'object' && !Array.isArray(d) && v && typeof v === 'object'
        ? { ...d, ...v }
        : v
  }
  return out as T
}

/** Muda o estado. A promessa resolve quando o servidor confirmou a gravação. */
export type Updater<T> = (next: Partial<T> | ((s: T) => T)) => Promise<void>

/** Estado sincronizado de um módulo. Funciona igual no painel e no overlay. */
export function useModuleState<T extends object>(
  room: string,
  mod: ModuleDef<T>,
): { state: T; update: Updater<T>; loaded: boolean } {
  const [state, setState] = useState<T>(mod.defaults)
  const [loaded, setLoaded] = useState(false)
  const stateRef = useRef(state)
  const path = roomPath(room, mod.id)

  useEffect(() => {
    return getStore().subscribe<Partial<T>>(path, (remote) => {
      const merged = mergeDefaults(mod.defaults, remote)
      stateRef.current = merged
      setState(merged)
      setLoaded(true)
    })
  }, [path, mod.defaults])

  const update = useCallback<Updater<T>>(
    (next) => {
      const prev = stateRef.current
      const value = typeof next === 'function' ? next(prev) : { ...prev, ...next }
      stateRef.current = value
      setState(value)
      return getStore()
        .set(path, value)
        .catch((err) => console.error('[overlay] erro ao salvar', err))
    },
    [path],
  )

  return { state, update, loaded }
}

/** Relógio corrigido pelo servidor, para o timer ficar igual no celular e no PC. */
export function useServerNow() {
  const offset = useRef(0)
  useEffect(() => getStore().subscribeServerOffset((o) => (offset.current = o)), [])
  return useCallback(() => Date.now() + offset.current, [])
}

/** Re-renderiza periodicamente (para contadores). */
export function useTick(ms = 250, enabled = true) {
  const [, setN] = useState(0)
  useEffect(() => {
    if (!enabled) return
    const id = setInterval(() => setN((n) => n + 1), ms)
    return () => clearInterval(id)
  }, [ms, enabled])
}

/** Qualquer dado da sala (times, aparência, automações...), com valor padrão. */
export function useSynced<T>(path: string | null, fallback: T): { value: T; set: (v: T) => Promise<void>; loaded: boolean } {
  const [value, setValue] = useState<T>(fallback)
  const [loaded, setLoaded] = useState(false)
  const fb = useRef(fallback)
  useEffect(() => {
    if (!path) return
    return getStore().subscribe<T>(path, (v) => {
      setValue(v ?? fb.current)
      setLoaded(true)
    })
  }, [path])
  const set = useCallback(
    (v: T) => {
      setValue(v)
      return path ? getStore().set(path, v) : Promise.resolve()
    },
    [path],
  )
  return { value, set, loaded }
}
