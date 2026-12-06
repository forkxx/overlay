import { useEffect, useState } from 'react'
import { findAction } from '../actions'
import { getEngine } from '../sync/engine'
import { Icon } from './Icon'

/** Teclas do painel no PC. `code` não muda com o layout do teclado (ABNT ou US). */
export const SHORTCUTS: { code: string; shift?: boolean; keys: string; action: string; label?: string }[] = [
  { code: 'Digit1', keys: '1', action: 'placar-esq-mais' },
  { code: 'Digit2', keys: '2', action: 'placar-dir-mais' },
  { code: 'Digit1', shift: true, keys: '⇧ 1', action: 'placar-esq-menos' },
  { code: 'Digit2', shift: true, keys: '⇧ 2', action: 'placar-dir-menos' },
  { code: 'KeyB', keys: 'B', action: 'alternar-ja-volto', label: 'Já volto (liga/desliga)' },
  { code: 'KeyT', keys: 'T', action: 'timer-play-pause' },
  { code: 'KeyS', keys: 'S', action: 'sorteio-girar' },
  { code: 'KeyX', keys: 'X', action: 'transicao' },
  { code: 'KeyV', keys: 'V', action: 'alternar-versus', label: 'Versus (liga/desliga)' },
  { code: 'KeyP', keys: 'P', action: 'alternar-placar', label: 'Placar (liga/desliga)' },
  { code: 'KeyH', keys: 'H', action: 'esconder-tudo' },
]

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

/** Liga os atalhos de teclado no painel. Mostra um aviso rápido com o que foi feito. */
export function useShortcuts(room: string, toast: (msg: string) => void, openHelp: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || typing(e.target)) return
      if (e.key === '?') {
        e.preventDefault()
        openHelp()
        return
      }
      const sc = SHORTCUTS.find((s) => s.code === e.code && !!s.shift === e.shiftKey)
      if (!sc) return
      e.preventDefault()
      const engine = getEngine(room)
      const a = findAction(engine, sc.action)
      if (!a) return
      toast(`${a.label}…`)
      a.run(engine).then(() => toast(`✓ ${a.label}`))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [room, toast, openHelp])
}

export function ShortcutsHelp({ room, onClose }: { room: string; onClose: () => void }) {
  const engine = getEngine(room)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-label="Atalhos de teclado" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <h2 className="grow title-icon"><Icon name="keyboard" /> Atalhos de teclado</h2>
          <button className="btn icon-btn" onClick={onClose} aria-label="Fechar"><Icon name="close" size={18} /></button>
        </div>
        <p className="muted small">Funcionam com o painel aberto no PC, fora das caixas de texto.</p>
        <div className="keys-grid">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="row">
              <span className={`key ${s.action === 'esconder-tudo' ? 'key-danger' : ''}`}>{s.keys}</span>
              <span className="small">{s.label ?? findAction(engine, s.action)?.label ?? s.action}</span>
            </div>
          ))}
          <div className="row">
            <span className="key">?</span>
            <span className="small">Mostrar esta lista</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Aviso pequeno no canto (atalhos, confirmações). */
export function useToast() {
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (!msg) return
    const id = setTimeout(() => setMsg(''), 1800)
    return () => clearTimeout(id)
  }, [msg])
  const view = msg ? (
    <div className="toast" role="status">
      {msg}
    </div>
  ) : null
  return { toast: setMsg, view }
}
