import type { ModuleDef } from '../types'
import { BrbControl } from './Control'
import { BrbOverlay } from './Overlay'

export interface BrbState {
  visible: boolean
  title: string
  subtitle: string
  /** horário (servidor) previsto para voltar; null = sem contagem */
  returnAt: number | null
  /** true = cobre a tela toda; false = só um banner */
  fullscreen: boolean
  accent: string
}

export const BRB_PRESETS = ['JÁ VOLTO', 'INTERVALO', 'COMEÇANDO EM BREVE', 'OBRIGADO POR ASSISTIR', 'PROBLEMAS TÉCNICOS']

export const brb: ModuleDef<BrbState> = {
  id: 'ja-volto',
  name: 'Já volto',
  icon: '⏸️',
  description: 'Tela de pausa com mensagem e contagem opcional',
  defaults: {
    visible: false,
    title: 'JÁ VOLTO',
    subtitle: 'Pega um café que eu já volto ☕',
    returnAt: null,
    fullscreen: true,
    accent: '#a855f7',
  },
  Control: BrbControl,
  Overlay: BrbOverlay,
}
