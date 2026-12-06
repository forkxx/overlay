import { useEffect, useRef, useState } from 'react'
import { DEFAULT_LOOK, lookOf, useAppearance, type ModLook } from '../appearance'
import { useRoom } from '../sync/RoomContext'
import { Icon } from './Icon'

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  onChange: (v: number) => void
}) {
  return (
    <label className="look-row">
      <span className="look-label">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <b className="look-value">
        {value > 0 && unit === 'px' ? '+' : ''}
        {value}
        {unit}
      </b>
    </label>
  )
}

/** Tamanho, transparência e ajuste fino de posição de um overlay (vale para todos). */
export function LookControls({ moduleId }: { moduleId: string }) {
  const { room } = useRoom()
  const { appearance, loaded, setLook, resetLook } = useAppearance(room)
  const look = lookOf(appearance, moduleId)
  const set = (p: Partial<ModLook>) => setLook(moduleId, p)
  const changed = (Object.keys(DEFAULT_LOOK) as (keyof ModLook)[]).some((k) => look[k] !== DEFAULT_LOOK[k])
  // aberto/fechado fica só por conta de quem toca no título: antes ele seguia "ajustado" e
  // fechava sozinho quando um valor voltava ao padrão (ex.: seta para um lado e para o outro)
  const [open, setOpen] = useState(changed)
  // quando os dados chegam do servidor, abre se este overlay já estava ajustado (só uma vez)
  const checked = useRef(false)
  useEffect(() => {
    if (!loaded || checked.current) return
    checked.current = true
    if (changed) setOpen(true)
  }, [loaded, changed])

  return (
    <details className="look" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <Icon name="sliders" size={18} /> Tamanho, transparência e posição
        {changed && <span className="pill-on">ajustado</span>}
      </summary>
      <div className="stack-sm look-body">
        <Slider label="Tamanho" value={look.scale} min={50} max={150} step={5} unit="%" onChange={(scale) => set({ scale })} />
        <Slider label="Opacidade" value={look.opacity} min={20} max={100} step={5} unit="%" onChange={(opacity) => set({ opacity })} />
        <Slider label="Mover →" value={look.dx} min={-960} max={960} step={10} unit="px" onChange={(dx) => set({ dx })} />
        <Slider label="Mover ↓" value={look.dy} min={-540} max={540} step={10} unit="px" onChange={(dy) => set({ dy })} />
        <div className="row wrap">
          <div className="nudge" role="group" aria-label="Empurrar 10 px">
            <button className="btn icon-btn" onClick={() => set({ dx: look.dx - 10 })} aria-label="Esquerda">←</button>
            <button className="btn icon-btn" onClick={() => set({ dy: look.dy - 10 })} aria-label="Cima">↑</button>
            <button className="btn icon-btn" onClick={() => set({ dy: look.dy + 10 })} aria-label="Baixo">↓</button>
            <button className="btn icon-btn" onClick={() => set({ dx: look.dx + 10 })} aria-label="Direita">→</button>
          </div>
          <span className="grow" />
          <button className="btn" disabled={!changed} onClick={() => resetLook(moduleId)}>
            <Icon name="reset" size={18} /> Restaurar
          </button>
        </div>
        <p className="muted small">Muda na hora, mesmo no modo ensaio. O tamanho cresce a partir do canto onde o overlay está.</p>
      </div>
    </details>
  )
}
