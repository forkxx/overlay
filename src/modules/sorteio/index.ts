import type { ModuleDef } from '../types'
import { RaffleControl } from './Control'
import { RaffleOverlay } from './Overlay'

export interface Spin {
  /** horário (servidor) em que começou a girar */
  at: number
  /** ângulo inicial e final da roleta, em graus */
  from: number
  to: number
  /** nome sorteado (guardado para não mudar se a lista for editada) */
  name: string
}

export interface RaffleState {
  visible: boolean
  title: string
  prize: string
  /** um nome por linha */
  entries: string
  durationMs: number
  spin: Spin | null
}

export const raffle: ModuleDef<RaffleState> = {
  id: 'sorteio',
  name: 'Sorteio',
  icon: 'wheel',
  description: 'Roleta que gira e escolhe um nome da lista',
  defaults: {
    visible: false,
    title: 'Sorteio',
    prize: '',
    entries: 'Ana\nBruno\nCarla\nDiego\nEdu\nFernanda',
    durationMs: 7000,
    spin: null,
  },
  Control: RaffleControl,
  Overlay: RaffleOverlay,
}

export function raffleNames(s: RaffleState) {
  return s.entries.split('\n').map((n) => n.trim()).filter(Boolean)
}

export const easeOut = (t: number) => 1 - (1 - t) ** 4

export function spinProgress(s: RaffleState, now: number) {
  if (!s.spin) return 1
  return Math.min(1, Math.max(0, (now - s.spin.at) / Math.max(1000, s.durationMs)))
}

export function wheelAngle(s: RaffleState, now: number) {
  if (!s.spin) return 0
  const { from, to } = s.spin
  return from + (to - from) * easeOut(spinProgress(s, now))
}

/** Sorteia um nome e calcula onde a roleta tem que parar (ponteiro no topo). */
export function spinRaffle(s: RaffleState, now: number): RaffleState {
  const names = raffleNames(s)
  if (names.length === 0) return s
  const winner = Math.floor(Math.random() * names.length)
  const slice = 360 / names.length
  const jitter = (Math.random() - 0.5) * slice * 0.6
  const target = (((360 - (winner + 0.5) * slice + jitter) % 360) + 360) % 360
  const from = s.spin ? ((s.spin.to % 360) + 360) % 360 : 0
  const delta = (((target - from) % 360) + 360) % 360
  const to = from + 360 * 6 + delta
  return { ...s, visible: true, spin: { at: now, from, to, name: names[winner] } }
}
