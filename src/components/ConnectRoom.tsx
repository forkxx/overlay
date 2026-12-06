import { useState } from 'react'
import { isValidRoomId } from '../sync/room'
import { Icon } from './Icon'

/** Tela mostrada quando o app instalado abre sem saber qual é a sala. */
export function ConnectRoom({ onConnect, onNew }: { onConnect: (room: string) => void; onNew: () => void }) {
  const [value, setValue] = useState('')
  const room = value.match(/sala=([a-z0-9]+)/)?.[1] ?? value.trim()
  const valid = isValidRoomId(room)

  return (
    <section className="card stack">
      <h2 className="title-icon"><Icon name="key" /> Conectar à sua sala</h2>
      <p className="muted">
        No PC, abra o painel, vá na aba <b>Links</b> e copie o link de <b>Controlar pelo celular</b>{' '}
        (ou o código da sala). Cole aqui:
      </p>
      <input
        className="input mono"
        placeholder="https://…#/?sala=… ou o código"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button className="btn primary huge" disabled={!valid} onClick={() => onConnect(room)}>
        Conectar
      </button>
      <button className="btn" onClick={onNew}>Criar uma sala nova</button>
    </section>
  )
}
