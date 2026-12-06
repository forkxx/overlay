import type { ModuleDef } from '../types'
import type { Pos } from '../placement'
import { ChallengesControl } from './Control'
import { ChallengesOverlay } from './Overlay'

export interface Challenge {
  id: string
  text: string
  done: boolean
}

export interface ChallengesState {
  visible: boolean
  title: string
  items: Challenge[]
  /** esconde da tela os já concluídos */
  hideDone: boolean
  pos: Pos
}

export const challenges: ModuleDef<ChallengesState> = {
  id: 'desafios',
  name: 'Desafios',
  icon: 'checklist',
  description: 'Lista de metas da live que você marca pelo celular',
  defaults: {
    visible: false,
    title: 'Desafios da live',
    items: [
      { id: 'a', text: '3 vitórias seguidas', done: false },
      { id: 'b', text: 'Ace com pistola', done: false },
      { id: 'c', text: '20 kills numa partida', done: false },
    ],
    hideDone: false,
    pos: { x: 0, y: 0 },
  },
  Control: ChallengesControl,
  Overlay: ChallengesOverlay,
}
