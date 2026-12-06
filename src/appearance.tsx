import type { ReactNode } from 'react'
import { resolvePos } from './modules/placement'
import { useSynced } from './sync/hooks'
import { roomData } from './sync/room'

/** Tamanho, transparência e ajuste de posição de um overlay. */
export interface ModLook {
  /** 50 a 150 (%) */
  scale: number
  /** 20 a 100 (%) */
  opacity: number
  /** deslocamento em px numa tela 1920x1080 */
  dx: number
  dy: number
}

export interface Appearance {
  theme: ThemeId
  mods: Record<string, Partial<ModLook>>
}

export type ThemeId = 'padrao' | 'esports' | 'neon' | 'clean' | 'retro'

export const THEMES: { id: ThemeId; name: string; desc: string }[] = [
  { id: 'padrao', name: 'Padrão', desc: 'O visual de sempre: escuro, cantos arredondados' },
  { id: 'esports', name: 'eSports', desc: 'Cantos retos, cortes na diagonal, cara de campeonato' },
  { id: 'neon', name: 'Neon', desc: 'Contorno brilhante em ciano e rosa, fundo roxo escuro' },
  { id: 'clean', name: 'Clean', desc: 'Placas brancas, texto escuro, sombra leve' },
  { id: 'retro', name: 'Retrô', desc: 'Papel creme, contorno grosso e sombra dura de fliperama' },
]

export const DEFAULT_LOOK: ModLook = { scale: 100, opacity: 100, dx: 0, dy: 0 }
export const DEFAULT_APPEARANCE: Appearance = { theme: 'padrao', mods: {} }

export function lookOf(a: Appearance, id: string): ModLook {
  return { ...DEFAULT_LOOK, ...(a.mods?.[id] ?? {}) }
}

export function useAppearance(room: string) {
  const { value, set, loaded } = useSynced<Appearance>(room ? roomData(room, 'aparencia') : null, DEFAULT_APPEARANCE)
  const a: Appearance = { theme: value?.theme ?? 'padrao', mods: value?.mods ?? {} }
  return {
    appearance: a,
    loaded,
    setTheme: (theme: ThemeId) => set({ ...a, theme }),
    setLook: (id: string, look: Partial<ModLook>) => set({ ...a, mods: { ...a.mods, [id]: { ...lookOf(a, id), ...look } } }),
    resetLook: (id: string) => {
      const mods = { ...a.mods }
      delete mods[id]
      return set({ ...a, mods })
    },
  }
}

export const themeClass = (t: ThemeId) => `tema-${t}`

/**
 * Ordem das camadas no OBS: telas cheias por cima dos cantos e a transição por cima de tudo.
 * (Cada overlay fica numa camada própria por causa do tamanho/posição.)
 */
const LAYER: Record<string, number> = {
  tabela: 8,
  chave: 8,
  sorteio: 8,
  versus: 9,
  'ja-volto': 10,
  encerramento: 10,
  transicao: 20,
}

/** Ponto de onde o overlay cresce/encolhe: o canto onde ele está. */
function origin(state: unknown): string {
  const s = (state ?? {}) as { pos?: unknown; position?: unknown }
  if (s.position === 'top') return '50% 0%'
  if (s.position === 'bottom') return '50% 100%'
  if (s.pos || typeof s.position === 'string') {
    const p = resolvePos(s.pos, s.position, { x: 50, y: 50 })
    return `${p.x}% ${p.y}%`
  }
  return '50% 50%'
}

/** Aplica tamanho, transparência e deslocamento num overlay. */
export function Appear({ id, look, state, children }: { id: string; look: ModLook; state: unknown; children: ReactNode }) {
  const changed = look.scale !== 100 || look.dx !== 0 || look.dy !== 0
  return (
    <div
      className="ov-layer"
      data-mod={id}
      style={{
        zIndex: LAYER[id] ?? 1,
        opacity: look.opacity / 100,
        transform: changed ? `translate(${look.dx}px, ${look.dy}px) scale(${look.scale / 100})` : undefined,
        transformOrigin: origin(state),
      }}
    >
      {children}
    </div>
  )
}
