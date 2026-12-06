import type { ModuleDef } from '../types'
import type { Pos } from '../placement'
import { MusicControl } from './Control'
import { MusicOverlay } from './Overlay'

export interface MusicState {
  visible: boolean
  label: string
  title: string
  artist: string
  /** link da capa (opcional) */
  coverUrl: string
  pos: Pos
}

export const music: ModuleDef<MusicState> = {
  id: 'musica',
  name: 'Tocando agora',
  icon: 'music',
  description: 'Nome da música e artista num cartão pequeno',
  defaults: {
    visible: false,
    label: 'Tocando agora',
    title: 'Nome da música',
    artist: 'Artista',
    coverUrl: '',
    pos: { x: 0, y: 0 },
  },
  Control: MusicControl,
  Overlay: MusicOverlay,
}
