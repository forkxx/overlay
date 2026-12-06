import type { FC } from 'react'
import type { Updater } from '../sync/hooks'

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
  icon: string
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
