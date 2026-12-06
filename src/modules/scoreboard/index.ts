import type { ModuleDef } from '../types'
import { ScoreboardControl } from './Control'
import { ScoreboardOverlay } from './Overlay'

export interface Team {
  name: string
  score: number
  color: string
}

export interface ScoreboardState {
  visible: boolean
  title: string
  position: 'top' | 'bottom'
  left: Team
  right: Team
}

export const scoreboard: ModuleDef<ScoreboardState> = {
  id: 'placar',
  name: 'Placar',
  icon: 'trophy',
  description: 'Placar entre dois times ou jogadores',
  defaults: {
    visible: true,
    title: 'MD3',
    position: 'top',
    left: { name: 'Time A', score: 0, color: '#3b82f6' },
    right: { name: 'Time B', score: 0, color: '#ef4444' },
  },
  Control: ScoreboardControl,
  Overlay: ScoreboardOverlay,
}
