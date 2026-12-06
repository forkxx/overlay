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
  /** nome do canal, em cima da mensagem */
  brand: string
  /** link de imagem (PNG/SVG) do logo; vazio = sem logo */
  logoUrl: string
  /** redes no rodapé, uma por linha (ex.: "Instagram @maxplays") */
  socials: string
  /** mostra a música do módulo "Tocando agora" */
  showMusic: boolean
}

export const BRB_PRESETS = ['JÁ VOLTO', 'INTERVALO', 'COMEÇANDO EM BREVE', 'OBRIGADO POR ASSISTIR', 'PROBLEMAS TÉCNICOS']

export const brb: ModuleDef<BrbState> = {
  id: 'ja-volto',
  name: 'Já volto',
  icon: 'pause',
  description: 'Tela de pausa com mensagem e contagem opcional',
  defaults: {
    visible: false,
    title: 'JÁ VOLTO',
    subtitle: 'Pega um café que eu já volto ☕',
    returnAt: null,
    fullscreen: true,
    accent: '#a855f7',
    brand: '',
    logoUrl: '',
    socials: '',
    showMusic: true,
  },
  Control: BrbControl,
  Overlay: BrbOverlay,
}
