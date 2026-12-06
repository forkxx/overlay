import type { ReactNode } from 'react'
import type { Position } from './types'

/**
 * Posição livre na tela, em % (0 = esquerda/topo, 100 = direita/baixo).
 * O ponto de apoio acompanha a posição: em x=100 a borda direita encosta na margem segura,
 * então nada sai da tela, seja qual for o tamanho do overlay.
 */
export interface Pos {
  x: number
  y: number
}

/** Margem segura (px numa tela 1920x1080). */
export const SAFE = 40
/** Grade do ímã: 12 colunas x 12 linhas. */
export const GRID = 12

const LEGACY: Record<Position | 'top' | 'bottom', Pos> = {
  top: { x: 50, y: 0 },
  bottom: { x: 50, y: 100 },
  'top-left': { x: 0, y: 0 },
  'top-center': { x: 50, y: 0 },
  'top-right': { x: 100, y: 0 },
  center: { x: 50, y: 50 },
  'bottom-left': { x: 0, y: 100 },
  'bottom-center': { x: 50, y: 100 },
  'bottom-right': { x: 100, y: 100 },
}

/** Aceita a posição nova ({x,y}) ou a antiga ('top-right'...), salva por versões anteriores. */
export function resolvePos(pos: unknown, legacy?: unknown, fallback: Pos = { x: 100, y: 0 }): Pos {
  if (pos && typeof pos === 'object' && 'x' in pos && 'y' in pos) {
    const p = pos as Pos
    return { x: clamp(Number(p.x)), y: clamp(Number(p.y)) }
  }
  if (typeof legacy === 'string' && legacy in LEGACY) return LEGACY[legacy as keyof typeof LEGACY]
  return fallback
}

export function snap(v: number) {
  const step = 100 / GRID
  return clamp(Math.round(v / step) * step)
}

function clamp(v: number) {
  return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0
}

/** Classes úteis para alinhar o conteúdo conforme o lado da tela. */
export function sideClass(p: Pos) {
  const h = p.x < 34 ? 'pl-l' : p.x > 66 ? 'pl-r' : 'pl-c'
  const v = p.y > 50 ? 'pl-b' : 'pl-t'
  return `${h} ${v}`
}

export function Placed({ pos, children, className = '' }: { pos: Pos; children: ReactNode; className?: string }) {
  return (
    <div
      className={`ov-placed ${sideClass(pos)} ${className}`}
      style={{
        left: `calc(${SAFE}px + (100% - ${SAFE * 2}px) * ${pos.x / 100})`,
        top: `calc(${SAFE}px + (100% - ${SAFE * 2}px) * ${pos.y / 100})`,
        transform: `translate(${-pos.x}%, ${-pos.y}%)`,
      }}
    >
      {children}
    </div>
  )
}
