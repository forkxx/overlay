import type { ModuleDef } from '../types'
import type { Pos } from '../placement'
import { SponsorsControl } from './Control'
import { SponsorsOverlay } from './Overlay'

export interface Sponsor {
  id: string
  name: string
  /** frase ou cupom */
  line: string
  logoUrl: string
  color: string
}

export interface SponsorsState {
  visible: boolean
  label: string
  items: Sponsor[]
  intervalSec: number
  pos: Pos
}

export const sponsors: ModuleDef<SponsorsState> = {
  id: 'apoio',
  name: 'Apoio',
  icon: 'megaphone',
  description: 'Patrocinadores e parceiros trocando sozinhos num canto',
  defaults: {
    visible: false,
    label: 'Apoio',
    items: [{ id: 'a', name: 'Sua marca aqui', line: 'Cupom LIVE10 = 10% off', logoUrl: '', color: '#f5a524' }],
    intervalSec: 10,
    pos: { x: 0, y: 100 },
  },
  Control: SponsorsControl,
  Overlay: SponsorsOverlay,
}
