import { useMemo, useState } from 'react'
import { listActions } from '../actions'
import { getEngine } from '../sync/engine'
import { actionUrl, roomData } from '../sync/room'
import { databaseUrl, getStore } from '../sync/store'
import { useRoom } from '../sync/RoomContext'
import { useModuleState } from '../sync/hooks'
import { scoreboard } from '../modules/scoreboard'
import { counter } from '../modules/contador'
import { CopyField } from './ui'
import { Icon } from './Icon'
import { useRunner } from './useRunner'

/** Aba "Stream Deck": cada ação vira um comando para um botão físico. */
export function StreamDeckTab() {
  const { room } = useRoom()
  const db = databaseUrl()
  const { obs, leader } = useRunner()
  // re-renderiza quando nomes de times/contadores mudam
  const sb = useModuleState(room, scoreboard).state
  const ct = useModuleState(room, counter).state
  const actions = useMemo(() => listActions(getEngine(room)), [room, sb, ct])
  const groups = [...new Set(actions.map((a) => a.group))]
  const [sel, setSel] = useState('placar-esq-mais')
  const action = actions.find((a) => a.id === sel) ?? actions[0]
  const [sent, setSent] = useState('')

  const url = db ? `${db}/salas/${room}/comandos.json` : ''
  const body = JSON.stringify({ a: action.id, t: { '.sv': 'timestamp' } })

  const test = async () => {
    const key = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
    setSent('Enviando…')
    await getStore().set(roomData(room, `comandos/${key}`), { a: action.id, t: getEngine(room).now() })
    setSent(obs > 0 || leader ? `✓ Enviado: ${action.label}` : '✓ Enviado, mas nenhum OBS ou painel está executando')
    setTimeout(() => setSent(''), 3000)
  }

  return (
    <div className="stack">
      <p className="muted">
        Cada botão do Stream Deck manda um comando para a sua sala, e o overlay aberto no OBS executa na hora. Não precisa
        abrir o painel nem o navegador.
      </p>

      {!db && (
        <div className="notice">
          O Stream Deck precisa do Firebase configurado (painel <b>● Online</b>). No modo local só funciona o link de ação mais
          abaixo, no mesmo computador.
        </div>
      )}

      <div className={`runner ${obs > 0 ? 'ok' : 'off'}`}>
        <i />
        {obs > 0 ? `OBS pronto para receber (${obs} ${obs === 1 ? 'fonte conectada' : 'fontes conectadas'})` : 'Nenhum OBS conectado agora: abra o OBS com um overlay desta sala'}
      </div>

      {db && (
        <section className="sub-card stack-sm">
          <b>Configurar uma vez no Stream Deck</b>
          <ol className="steps sd-steps">
            <li>
              No app do Stream Deck, abra a <b>Marketplace</b> (ícone de loja) e instale o plugin grátis <b>API Ninja</b>, da
              BarRaider.
            </li>
            <li>Arraste a ação <b>API Ninja</b> para um botão.</li>
            <li>
              No plugin: método <b>POST</b>, cole o <b>endereço</b> abaixo, tipo de conteúdo <b>application/json</b> e cole o
              <b> corpo</b> da ação que você quer.
            </li>
            <li>Dê um nome e um ícone ao botão. Para outro botão, repita trocando só o corpo.</li>
          </ol>
        </section>
      )}

      <label className="field">
        <span className="field-label">Ação do botão</span>
        <select className="input" value={action.id} onChange={(e) => setSel(e.target.value)}>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {actions.filter((a) => a.group === g).map((a) => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      {db && (
        <>
          <CopyField label="Endereço (URL), igual para todos os botões" value={url} />
          <CopyField label={`Corpo (body) para "${action.label}"`} value={body} />
          <div className="row wrap">
            <button className="btn primary" onClick={test}>
              <Icon name="play" size={18} /> Testar este comando agora
            </button>
            {sent && <span className="muted small">{sent}</span>}
          </div>
        </>
      )}

      <details className="more-links">
        <summary>Outras formas: link de ação (celular, Touch Portal, Companion)</summary>
        <div className="stack-sm">
          <p className="muted small">
            Abrir este link faz a ação. Serve para atalho na tela do celular, para o Touch Portal ou Bitfocus Companion (ação
            de abrir URL), ou para a ação <b>Site</b> nativa do Stream Deck (essa abre uma aba do navegador a cada toque, por
            isso o API Ninja é melhor).
          </p>
          <CopyField value={actionUrl(room, action.id)} />
          {db && (
            <p className="muted small">
              Programas que mandam requisição HTTP (Companion "Generic HTTP", Touch Portal, scripts) também podem usar o mesmo
              POST de cima.
            </p>
          )}
        </div>
      </details>

      <details className="more-links">
        <summary>Todos os corpos de uma vez</summary>
        <div className="sd-table">
          {actions.map((a) => (
            <div key={a.id} className="sd-row">
              <span>{a.label}</span>
              <code className="mono">{a.id}</code>
            </div>
          ))}
        </div>
        <p className="muted small">
          O corpo é sempre {'{"a":"'}<b>código</b>{'","t":{".sv":"timestamp"}}'}. O "t" faz o comando ser ignorado se chegar
          atrasado (mais de 30 s), por exemplo com o OBS fechado.
        </p>
      </details>
    </div>
  )
}
