import type { ModuleDef, Position } from '../types'
import { TimerControl } from './Control'
import { TimerOverlay } from './Overlay'

export interface TimerState {
  visible: boolean
  label: string
  mode: 'countdown' | 'stopwatch'
  durationMs: number
  running: boolean
  /** horário (servidor) em que começou a rodar pela última vez */
  startedAt: number | null
  /** tempo acumulado antes do último play */
  elapsedMs: number
  endText: string
  position: Position
}

export function timerElapsed(s: TimerState, now: number) {
  return s.elapsedMs + (s.running && s.startedAt ? now - s.startedAt : 0)
}

export function timerDisplayMs(s: TimerState, now: number) {
  const elapsed = timerElapsed(s, now)
  return s.mode === 'countdown' ? Math.max(0, s.durationMs - elapsed) : elapsed
}

export const timer: ModuleDef<TimerState> = {
  id: 'timer',
  name: 'Timer',
  icon: '⏱️',
  description: 'Contagem regressiva ou cronômetro',
  defaults: {
    visible: true,
    label: 'Começa em',
    mode: 'countdown',
    durationMs: 5 * 60_000,
    running: false,
    startedAt: null,
    elapsedMs: 0,
    endText: 'AGORA!',
    position: 'top-right',
  },
  Control: TimerControl,
  Overlay: TimerOverlay,
}
