import type { ModuleDef, Position } from '../types'
import type { Pos } from '../placement'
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
  /** posição antiga (versões anteriores); a nova é `pos` */
  position: Position
  pos?: Pos
}

export function timerElapsed(s: TimerState, now: number) {
  return s.elapsedMs + (s.running && s.startedAt ? now - s.startedAt : 0)
}

export function timerDisplayMs(s: TimerState, now: number) {
  const elapsed = timerElapsed(s, now)
  return s.mode === 'countdown' ? Math.max(0, s.durationMs - elapsed) : elapsed
}

export function timerPlay(s: TimerState, now: number): TimerState {
  return { ...s, running: true, startedAt: now }
}

export function timerPause(s: TimerState, now: number): TimerState {
  return { ...s, running: false, startedAt: null, elapsedMs: timerElapsed(s, now) }
}

export const timer: ModuleDef<TimerState> = {
  id: 'timer',
  name: 'Timer',
  icon: 'timer',
  description: 'Contagem regressiva ou cronômetro',
  defaults: {
    // começa escondido: sem isso o "Começa em 05:00" aparecia na live (principalmente na fonte única
    // com todos os overlays) enquanto o timer nunca tinha sido mexido no painel
    visible: false,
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
