import type { ModuleDef } from '../types'
import { asList } from '../types'
import type { Pos } from '../placement'
import { CounterControl } from './Control'
import { CounterOverlay } from './Overlay'

export interface CounterItem {
  id: string
  label: string
  value: number
  color: string
}

export interface CounterState {
  visible: boolean
  items: CounterItem[]
  pos: Pos
}

export const counter: ModuleDef<CounterState> = {
  id: 'contador',
  name: 'Contador',
  icon: 'counter',
  description: 'Números que você soma pelo celular: mortes, kills, vitórias...',
  defaults: {
    visible: false,
    items: [
      { id: 'a', label: 'Mortes', value: 0, color: '#e5484d' },
      { id: 'b', label: 'Kills', value: 0, color: '#30a46c' },
    ],
    pos: { x: 100, y: 25 },
  },
  Control: CounterControl,
  Overlay: CounterOverlay,
}

export function bumpCounter(s: CounterState, id: string, delta: number): CounterState {
  const items = asList<CounterItem>(s.items)
  return { ...s, items: items.map((it) => (it.id === id ? { ...it, value: Math.max(0, it.value + delta) } : it)) }
}
