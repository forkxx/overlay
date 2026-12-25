import type { ModuleDef } from '../types'
import type { Pos } from '../placement'
import type { Side } from './logic'
import { BolaoControl } from './Control'
import { BolaoOverlay } from './Overlay'

/** Só a configuração. A rodada, os palpites e os pontos ficam em salas/<sala>/bolao (veja logic.ts). */
export interface BolaoState {
  visible: boolean
  view: 'bolao' | 'ranking'
  title: string
  fromScoreboard: boolean
  a: Side
  b: Side
  command: string
  /** segundos para fechar sozinho; 0 = só no botão */
  secs: number
  /** saldo de cada espectador no começo do mês */
  start: number
  /** canal da Twitch; vazio = não lê */
  twitch: string
  /** YouTube e Kick, pelo Streamer.bot */
  streamerbot: boolean
  sbAddress: string
  pos: Pos
}

export const bolao: ModuleDef<BolaoState> = {
  id: 'bolao',
  name: 'Bolão',
  icon: 'coins',
  description: 'O chat aposta pontos de mentira em quem vai vencer',
  defaults: {
    visible: false,
    view: 'bolao',
    title: 'Quem vence?',
    fromScoreboard: false,
    a: { name: 'Azul', word: '', color: '#3b82f6' },
    b: { name: 'Vermelho', word: '', color: '#ef4444' },
    command: '!palpite',
    secs: 120,
    start: 1000,
    twitch: '',
    streamerbot: false,
    sbAddress: '127.0.0.1:8080',
    pos: { x: 50, y: 100 },
  },
  Control: BolaoControl,
  Overlay: BolaoOverlay,
}
