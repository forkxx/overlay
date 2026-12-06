import type { ModuleDef } from '../types'
import { OutroControl } from './Control'
import { OutroOverlay } from './Overlay'

export interface OutroStat {
  id: string
  label: string
  value: string
}

export interface OutroState {
  visible: boolean
  brand: string
  title: string
  subtitle: string
  stats: OutroStat[]
  next: string
  accent: string
}

export const outro: ModuleDef<OutroState> = {
  id: 'encerramento',
  name: 'Encerramento',
  icon: 'flag',
  description: 'Tela final com destaques da live e a próxima data',
  defaults: {
    visible: false,
    brand: '',
    title: 'VALEU PELA LIVE!',
    subtitle: 'Segue lá para não perder a próxima',
    stats: [
      { id: 'a', label: 'Novos inscritos', value: '0' },
      { id: 'b', label: 'Maior doação', value: '—' },
      { id: 'c', label: 'Tempo de live', value: '0h00' },
    ],
    next: 'Próxima: sábado, 15h',
    accent: '#7c5cff',
  },
  Control: OutroControl,
  Overlay: OutroOverlay,
}
