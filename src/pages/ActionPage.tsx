import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { isValidRoomId } from '../sync/room'
import { getEngine } from '../sync/engine'
import { findAction } from '../actions'
import { Brand } from '../components/Brand'

/**
 * Link de ação (#/acao/<id>?sala=...): faz a ação na sala e mostra "feito".
 * Serve para atalhos do celular e para o botão "Site" do Stream Deck.
 */
export function ActionPage() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const room = params.get('sala')
  const [msg, setMsg] = useState('Enviando…')

  useEffect(() => {
    if (!isValidRoomId(room)) {
      setMsg('Link sem sala. Copie o link pelo painel, na aba Stream Deck.')
      return
    }
    const engine = getEngine(room)
    let alive = true
    engine.ready().then(async () => {
      const a = findAction(engine, id)
      if (!a) return alive && setMsg(`Ação "${id}" não existe.`)
      await a.run(engine)
      if (!alive) return
      setMsg(`✓ ${a.label}`)
      // abas abertas por script podem se fechar sozinhas
      setTimeout(() => window.close(), 800)
    })
    return () => {
      alive = false
    }
  }, [room, id])

  return (
    <div className="panel action-page">
      <header className="panel-header"><Brand /></header>
      <section className="card">
        <p className="action-msg">{msg}</p>
        <p className="muted">Pode fechar esta aba.</p>
      </section>
    </div>
  )
}
