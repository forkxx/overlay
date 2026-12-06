import type { FC } from 'react'
import type { Updater } from '../sync/hooks'
import type { IconName } from '../components/Icon'

export interface ControlProps<T> {
  state: T
  update: Updater<T>
  /** horário atual corrigido pelo servidor */
  now: () => number
}

export interface OverlayProps<T> {
  state: T
  now: () => number
}

/**
 * Um módulo = dados + controle no painel + visual no overlay.
 * Para criar um overlay novo, crie uma pasta em src/modules e registre em registry.ts.
 */
export interface ModuleDef<T extends object = any> {
  id: string // usado na URL: #/overlay/<id>
  name: string
  icon: IconName
  description: string
  defaults: T
  Control: FC<ControlProps<T>>
  Overlay: FC<OverlayProps<T>>
}

export type Position =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export const POSITIONS: { value: Position; label: string }[] = [
  { value: 'top-left', label: 'Topo esquerda' },
  { value: 'top-center', label: 'Topo centro' },
  { value: 'top-right', label: 'Topo direita' },
  { value: 'center', label: 'Centro' },
  { value: 'bottom-left', label: 'Embaixo esquerda' },
  { value: 'bottom-center', label: 'Embaixo centro' },
  { value: 'bottom-right', label: 'Embaixo direita' },
]

export function formatDuration(ms: number, alwaysHours = false): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 || alwaysHours ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

/** id curto para itens de listas */
export function uid() {
  return Math.random().toString(36).slice(2, 9)
}

/** O Firebase pode devolver listas como objeto ({0: .., 1: ..}); isto sempre devolve um array. */
export function asList<T>(v: unknown): T[] {
  if (Array.isArray(v)) return v.filter((x) => x != null) as T[]
  if (v && typeof v === 'object') return Object.values(v) as T[]
  return []
}

/** Move um item da lista para cima (-1) ou para baixo (+1). */
export function move<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const j = index + dir
  if (j < 0 || j >= list.length) return list
  const out = [...list]
  ;[out[index], out[j]] = [out[j], out[index]]
  return out
}
