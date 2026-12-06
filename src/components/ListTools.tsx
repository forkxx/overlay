import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { Icon } from './Icon'

/** Move o item `from` para a posição `to`. */
export function moveTo<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list
  const out = [...list]
  const [it] = out.splice(from, 1)
  out.splice(to, 0, it)
  return out
}

/**
 * Alça de arrastar: segure e arraste a linha para cima ou para baixo.
 * Funciona com dedo e mouse; no teclado, setas para cima e para baixo.
 * As linhas irmãs são os outros elementos com a mesma classe dentro do mesmo pai.
 */
export function DragHandle({ index, count, onMoveTo }: { index: number; count: number; onMoveTo: (to: number) => void }) {
  const drag = useRef<{ row: HTMLElement; rows: HTMLElement[]; mids: number[]; startY: number; to: number } | null>(null)

  const rowsOf = (row: HTMLElement) =>
    Array.from(row.parentElement?.children ?? []).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains(row.classList[0]),
    )

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    const row = (e.currentTarget.closest('[data-sort-row]') ?? e.currentTarget.closest('.list-row')) as HTMLElement | null
    if (!row) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const rows = rowsOf(row)
    // meio de cada linha no começo do arraste (as linhas se mexem depois)
    const mids = rows.map((r) => {
      const b = r.getBoundingClientRect()
      return b.top + b.height / 2
    })
    drag.current = { row, rows, mids, startY: e.clientY, to: index }
    row.classList.add('is-dragging')
    navigator.vibrate?.(10)
  }

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d) return
    const dy = e.clientY - d.startY
    d.row.style.transform = `translateY(${dy}px)`
    // posição nova = quantas linhas têm o meio acima do ponteiro
    let to = 0
    d.rows.forEach((r, i) => {
      if (r !== d.row && e.clientY > d.mids[i]) to++
    })
    to = Math.min(count - 1, Math.max(0, to))
    if (to !== d.to) navigator.vibrate?.(5)
    d.to = to
    // abre espaço nas outras linhas
    const h = d.row.getBoundingClientRect().height + 8
    d.rows.forEach((r, i) => {
      if (r === d.row) return
      const shift = index < to && i > index && i <= to ? -h : index > to && i < index && i >= to ? h : 0
      r.style.transform = shift ? `translateY(${shift}px)` : ''
    })
  }

  const onUp = () => {
    const d = drag.current
    if (!d) return
    d.rows.forEach((r) => (r.style.transform = ''))
    d.row.classList.remove('is-dragging')
    drag.current = null
    if (d.to !== index) onMoveTo(d.to)
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp' && index > 0) {
      e.preventDefault()
      onMoveTo(index - 1)
    } else if (e.key === 'ArrowDown' && index < count - 1) {
      e.preventDefault()
      onMoveTo(index + 1)
    }
  }

  return (
    <button
      type="button"
      className="btn icon-btn drag-handle"
      aria-label="Arrastar para mudar a ordem (ou use as setas do teclado)"
      title="Arraste para mudar a ordem"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
      disabled={count < 2}
    >
      <Icon name="drag" size={20} />
    </button>
  )
}

/** Alça de arrastar e botão de apagar de um item de lista no painel. */
export function RowTools({
  index,
  count,
  onMoveTo,
  onRemove,
}: {
  index: number
  count: number
  onMoveTo: (to: number) => void
  onRemove: () => void
}) {
  return (
    <div className="row-tools">
      <DragHandle index={index} count={count} onMoveTo={onMoveTo} />
      <button className="btn icon-btn danger" onClick={onRemove} aria-label="Apagar"><Icon name="trash" size={18} /></button>
    </div>
  )
}

/** Botão grande de mostrar/esconder, igual ao do Já volto. */
export function ShowButton({ visible, onToggle, what = 'na tela' }: { visible: boolean; onToggle: () => void; what?: string }) {
  return (
    <button className={`btn huge ${visible ? 'danger' : 'primary'}`} onClick={onToggle}>
      <Icon name={visible ? 'eyeOff' : 'eye'} /> {visible ? `Esconder ${what}` : `Mostrar ${what}`}
    </button>
  )
}
