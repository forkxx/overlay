import { useState, type FormEvent } from 'react'
import type { ControlProps } from '../types'
import type { FilaState } from './index'
import { publicName, queueOf, type FilaData, type Player } from './logic'
import { addByHand, addTestPlayers, callPlayer, clearQueue, closeQueue, filaPath, finishPlayer, nextPlayer, openQueue, removePlayer, skipPlayer, toEnd, undoLast } from './ops'
import { GAMES, type Game } from './topbr'
import { PlayerInfo } from './PlayerInfo'
import { bolao } from '../bolao'
import { ChatSource } from '../bolao/ChatSource'
import { Field } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { PositionPicker } from '../../components/PositionPicker'
import { Icon } from '../../components/Icon'
import { useSynced, useTick } from '../../sync/hooks'
import { useOtherModule, useRoom } from '../../sync/RoomContext'
import { getEngine, type RoomEngine } from '../../sync/engine'

export function FilaControl({ state, update, now }: ControlProps<FilaState>) {
  const { room } = useRoom()
  const chat = useOtherModule(bolao)
  const { value: data } = useSynced<FilaData | null>(filaPath(room), null)
  const [text, setText] = useState('')
  useTick(5000)

  const queue = queueOf(data)
  const cur = data?.agora
  const unit = GAMES.find((g) => g.id === state.game)?.unit ?? ''

  // a fila anda na hora, mesmo no modo ensaio
  const act = (fn: (e: RoomEngine) => Promise<unknown>) => async () => {
    const e = getEngine(room)
    await e.ready()
    await fn(e).catch((err) => console.error('[overlay] fila', err))
  }
  const add = (ev: FormEvent) => {
    ev.preventDefault()
    if (!text.trim()) return
    act((e) => addByHand(e, text))()
    setText('')
  }

  return (
    <div className="stack">
      <div className="sub-card stack-sm">
        {cur ? (
          <>
            <span className="field-label">Jogando agora</span>
            <Who p={cur} unit={unit} />
          </>
        ) : (
          <b>{queue.length ? 'Ninguém jogando agora' : data?.aberta ? 'Fila aberta, esperando o chat' : 'Fila fechada'}</b>
        )}
        <button className="btn huge primary" disabled={!queue.length} onClick={act(nextPlayer)}>
          <Icon name="play" /> {queue.length ? `Chamar ${queue[0].n}` : 'Chamar o próximo'}
        </button>
        <div className="row wrap">
          {cur && <button className="btn" onClick={act(skipPlayer)}>Não apareceu, pular</button>}
          {cur && <button className="btn" onClick={act(finishPlayer)}>Terminou</button>}
          {cur && data?.antes && <button className="btn" onClick={act(undoLast)}><Icon name="reset" size={18} /> Desfazer</button>}
          {data?.aberta ? (
            <button className="btn" onClick={act(closeQueue)}>Fechar a fila</button>
          ) : (
            <button className="btn primary" onClick={act(openQueue)}>Abrir a fila</button>
          )}
        </div>
      </div>

      <div className="sub-card stack-sm">
        <b>Na fila ({queue.length}{state.max > 0 ? ` de ${state.max}` : ''})</b>
        {queue.length === 0 && <span className="muted small">Ninguém ainda.</span>}
        {queue.map((p, i) => (
          <div key={p.key} className="fl-item">
            <span className="muted">{i + 1}</span>
            <Who p={p} unit={unit} />
            <div className="row">
              <button className="btn icon-btn" onClick={act((e) => callPlayer(e, p.key))} aria-label={`Chamar ${p.n} agora`} title="Chamar agora"><Icon name="play" size={18} /></button>
              <button className="btn icon-btn" onClick={act((e) => toEnd(e, p.key))} aria-label={`Mandar ${p.n} para o fim`} title="Pular: vai para o fim da fila"><Icon name="down" size={18} /></button>
              <button className="btn icon-btn danger" onClick={() => removePlayer(room, p.key)} aria-label={`Tirar ${p.n} da fila`} title="Tirar da fila"><Icon name="trash" size={18} /></button>
            </div>
          </div>
        ))}
        <form className="row" onSubmit={add}>
          <input className="input grow" placeholder="nick raça pontos" value={text} onChange={(e) => setText(e.target.value)} aria-label="Pôr alguém na fila" />
          <button className="btn" type="submit"><Icon name="plus" size={18} /> Pôr</button>
        </form>
        <div className="row wrap">
          <button className="btn" onClick={act(addTestPlayers)}>Pôr gente de teste</button>
          {(queue.length > 0 || cur) && (
            <button className="btn danger" onClick={() => confirm('Esvaziar a fila? Não dá para desfazer.') && act(clearQueue)()}>Esvaziar</button>
          )}
        </div>
      </div>

      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} />

      <p className="muted small">
        O chat escreve <b>{state.command}</b> e, se o nick do jogo for outro, <b>{state.command} nick</b>. Raça e pontuação vêm do
        Top BR. Quem não está lá pode dizer: <b>{state.command} nick {state.game === 'wc3' ? 'orc ' : ''}1500</b>, e a pontuação
        aparece com ~. Nesse caso a tela mostra o nome do chat, e o nick fica só aqui. <b>{state.leave}</b> sai da fila.
      </p>
      <div className="row wrap">
        <Field label="Jogo">
          <select className="input" value={state.game} onChange={(e) => update({ game: e.target.value as Game })}>
            {GAMES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </Field>
        <Field label="Título">
          <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
        </Field>
        <Field label="Quantos cabem (0 = sem limite)">
          <input className="input" type="number" min={0} value={state.max} onChange={(e) => update({ max: Math.max(0, Math.floor(Number(e.target.value)) || 0) })} />
        </Field>
        <Field label="Próximos na tela">
          <input className="input" type="number" min={1} max={10} value={state.show} onChange={(e) => update({ show: Math.min(10, Math.max(1, Math.floor(Number(e.target.value)) || 1)) })} />
        </Field>
        <Field label="Comando para entrar">
          <input className="input" value={state.command} onChange={(e) => update({ command: e.target.value.replace(/\s/g, '') })} />
        </Field>
        <Field label="Comando para sair">
          <input className="input" value={state.leave} onChange={(e) => update({ leave: e.target.value.replace(/\s/g, '') })} />
        </Field>
      </div>

      <ChatSource state={chat.state} update={chat.update} now={now} />
      <PositionPicker moduleId="fila" value={state.pos} onChange={(pos) => update({ pos })} />
    </div>
  )
}

/** Nick no jogo (o que serve para achar a pessoa) e, se for outro, o nome no chat. */
function Who({ p, unit }: { p: Player; unit: string }) {
  return (
    <div className="grow">
      <b>{p.n}</b>
      {p.c !== p.n && <span className="muted small"> chat: {p.c}{publicName(p) === p.c ? ' (é o que aparece na tela)' : ''}</span>}
      <div className="small"><PlayerInfo p={p} unit={unit} /></div>
    </div>
  )
}
