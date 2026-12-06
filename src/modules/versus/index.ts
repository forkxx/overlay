import type { ModuleDef } from '../types'
import { VersusControl } from './Control'
import { VersusOverlay } from './Overlay'

export interface VsTeam {
  name: string
  /** sigla dentro do escudo; vazio = 2 primeiras letras do nome */
  tag: string
  color: string
  logoUrl: string
}

export interface VersusState {
  visible: boolean
  title: string
  subtitle: string
  /** usa nomes e cores do Placar */
  fromScoreboard: boolean
  left: VsTeam
  right: VsTeam
}

export const versus: ModuleDef<VersusState> = {
  id: 'versus',
  name: 'Versus',
  icon: 'versus',
  description: 'Tela cheia de apresentação do confronto',
  defaults: {
    visible: false,
    title: 'Grande final',
    subtitle: 'MD3',
    fromScoreboard: true,
    left: { name: 'Time A', tag: '', color: '#3b82f6', logoUrl: '' },
    right: { name: 'Time B', tag: '', color: '#ef4444', logoUrl: '' },
  },
  Control: VersusControl,
  Overlay: VersusOverlay,
}

export function teamTag(t: VsTeam) {
  if (t.tag.trim()) return t.tag.trim().slice(0, 4).toUpperCase()
  const words = t.name.trim().split(/\s+/).filter(Boolean)
  const tag = words.length > 1 ? words.map((w) => w[0]).join('') : t.name.trim()
  return tag.slice(0, 2).toUpperCase() || '?'
}
