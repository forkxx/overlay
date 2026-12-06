import { useRef, useState, type PointerEvent } from 'react'
import { GRID, resolvePos, snap, type Pos } from '../modules/placement'
import type { ModuleDef } from '../modules/types'
import { useRoom } from '../sync/RoomContext'
import { useModuleState } from '../sync/hooks'

/** Lê a posição de outro módulo (se ele tiver uma) para mostrar como "fantasma" na grade. */
function Ghost({ room, mod }: { room: string; mod: ModuleDef }) {
  const { state } = useModuleState(room, mod)
  const s = state as { pos?: unknown; position?: unknown; visible?: boolean }
  if (s.visible === false) return null
  const p = resolvePos(s.pos, s.position)
  return (
    <span className="pp-ghost" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: `translate(${-p.x}%, ${-p.y}%)` }} title={mod.name}>
      {mod.name}
    </span>
  )
}

const hasPos = (m: ModuleDef) => 'pos' in m.defaults || 'position' in m.defaults

/**
 * Escolher a posição arrastando numa miniatura 16:9.
 * A área tracejada é a margem segura; com o ímã ligado a posição gruda na grade 12x12.
 * Os outros overlays visíveis aparecem apagados, para não colocar um em cima do outro.
 */
export function PositionPicker({
  moduleId,
  value,
  onChange,
  label = 'Posição na tela',
}: {
  moduleId: string
  value: Pos
  onChange: (p: Pos) => void
  label?: string
}) {
  const { room, modules } = useRoom()
  const box = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Pos | null>(null)
  const [magnet, setMagnet] = useState(true)
  const shown = drag ?? value

  const fromEvent = (e: PointerEvent): Pos => {
    const r = box.current!.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    return magnet ? { x: snap(x), y: snap(y) } : { x: clamp(x), y: clamp(y) }
  }

  const nudge = (dx: number, dy: number) => {
    const step = 100 / GRID
    onChange({ x: clamp(value.x + dx * step), y: clamp(value.y + dy * step) })
  }

  return (
    <div className="field">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="field-label">{label}</span>
        <label className="pp-magnet">
          <input type="checkbox" checked={magnet} onChange={(e) => setMagnet(e.target.checked)} /> Ímã na grade
        </label>
      </div>
      <div
        ref={box}
        className="pp-box"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuetext={`${Math.round(shown.x)}% da esquerda, ${Math.round(shown.y)}% do topo`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag(fromEvent(e))
        }}
        onPointerMove={(e) => drag && setDrag(fromEvent(e))}
        onPointerUp={(e) => {
          if (!drag) return
          onChange(fromEvent(e))
          setDrag(null)
        }}
        onPointerCancel={() => setDrag(null)}
        onKeyDown={(e) => {
          const k: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
          }
          if (k[e.key]) {
            e.preventDefault()
            nudge(...k[e.key])
          }
        }}
      >
        <div className="pp-safe">
          {modules.filter((m) => m.id !== moduleId && hasPos(m)).map((m) => (
            <Ghost key={m.id} room={room} mod={m} />
          ))}
          <span className="pp-dot" style={{ left: `${shown.x}%`, top: `${shown.y}%` }} />
        </div>
      </div>
      <span className="field-label">Toque ou arraste. A borda tracejada é a margem segura da tela.</span>
    </div>
  )
}

function clamp(v: number) {
  return Math.min(100, Math.max(0, v))
}
