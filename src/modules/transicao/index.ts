import type { ModuleDef } from '../types'
import { TransitionControl } from './Control'
import { TransitionOverlay } from './Overlay'

export interface TransitionState {
  /** texto principal e a parte colorida (ex.: MAX + PLAYS) */
  text: string
  accentText: string
  logoUrl: string
  color: string
  durationMs: number
  /** horário (servidor) do último disparo */
  at: number | null
}

export const transition: ModuleDef<TransitionState> = {
  id: 'transicao',
  name: 'Transição',
  icon: 'zap',
  description: 'Faixa com seu logo que varre a tela ao trocar de cena',
  defaults: {
    text: 'SEU',
    accentText: 'CANAL',
    logoUrl: '',
    color: '#7c5cff',
    durationMs: 1800,
    at: null,
  },
  Control: TransitionControl,
  Overlay: TransitionOverlay,
}

export function fireTransition(s: TransitionState, now: number): TransitionState {
  return { ...s, at: now }
}
