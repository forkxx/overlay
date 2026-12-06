import { Icon } from './Icon'

/** Botões de subir, descer e apagar um item de lista no painel. */
export function RowTools({
  onUp,
  onDown,
  onRemove,
  first,
  last,
}: {
  onUp: () => void
  onDown: () => void
  onRemove: () => void
  first: boolean
  last: boolean
}) {
  return (
    <div className="row-tools">
      <button className="btn icon-btn" onClick={onUp} disabled={first} aria-label="Subir"><Icon name="up" size={18} /></button>
      <button className="btn icon-btn" onClick={onDown} disabled={last} aria-label="Descer"><Icon name="down" size={18} /></button>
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
