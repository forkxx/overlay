import type { ModuleDef } from '../types'
import type { Pos } from '../placement'
import type { Network } from './networks'
import { SocialsControl } from './Control'
import { SocialsOverlay } from './Overlay'

export interface SocialItem {
  id: string
  network: Network
  handle: string
}

export interface SocialsState {
  visible: boolean
  items: SocialItem[]
  /** 'rotate' = uma de cada vez; 'list' = todas juntas */
  layout: 'rotate' | 'list'
  intervalSec: number
  pos: Pos
}

export const socials: ModuleDef<SocialsState> = {
  id: 'redes',
  name: 'Redes',
  icon: 'share',
  description: 'Suas redes sociais trocando sozinhas num canto',
  defaults: {
    visible: false,
    items: [
      { id: 'a', network: 'instagram', handle: '@seucanal' },
      { id: 'b', network: 'tiktok', handle: '@seucanal' },
      { id: 'c', network: 'youtube', handle: '/@seucanal' },
    ],
    layout: 'rotate',
    intervalSec: 8,
    pos: { x: 100, y: 100 },
  },
  Control: SocialsControl,
  Overlay: SocialsOverlay,
}
