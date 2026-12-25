import type { ModuleDef } from '../types'
import type { Pos } from '../placement'
import type { Game } from './topbr'
import { FilaControl } from './Control'
import { FilaOverlay } from './Overlay'

/** Só a configuração. Quem está na fila fica em salas/<sala>/fila (veja logic.ts). */
export interface FilaState {
  visible: boolean
  title: string
  game: Game
  command: string
  leave: string
  /** quantos cabem na fila; 0 = sem limite */
  max: number
  /** quantos próximos aparecem na tela */
  show: number
  pos: Pos
}

export const fila: ModuleDef<FilaState> = {
  id: 'fila',
  name: 'Fila',
  icon: 'queue',
  description: 'Quem quer jogar com você entra na fila pelo chat',
  defaults: {
    visible: false,
    title: 'Jogue comigo',
    game: 'wc3',
    command: '!jogar',
    leave: '!sair',
    max: 20,
    show: 5,
    pos: { x: 100, y: 50 },
  },
  Control: FilaControl,
  Overlay: FilaOverlay,
}
