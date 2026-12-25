import type { ControlProps } from '../types'
import { formatDuration } from '../types'
import type { BolaoState } from './index'
import type { ReaderStatus } from './reader'
import type { ConnState } from './chat'
import { twitchChannel } from './chat'
import { betsOf, closeTime, fmt, monthKey, phaseOf, ranking, totals, wordsFor, SIDES, type BolaoData, type Side, type SideId } from './logic'
import { addTestBets, bolaoPath, cancelRound, closeRound, openRound, resetMonth, setWinner, sidesOf, undoWinner } from './ops'
import { Field, Toggle } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { PositionPicker } from '../../components/PositionPicker'
import { Icon } from '../../components/Icon'
import { useSynced, useTick } from '../../sync/hooks'
import { useOtherModule, useRoom } from '../../sync/RoomContext'
import { getEngine, type RoomEngine } from '../../sync/engine'
import { roomData } from '../../sync/room'
import { scoreboard } from '../scoreboard'

const CONN: Record<ConnState, string> = { off: 'desligado', conectando: 'conectando…', ok: 'lendo o chat', erro: 'sem conexão' }

export function BolaoControl({ state, update, now }: ControlProps<BolaoState>) {
  const { room } = useRoom()
  const sb = useOtherModule(scoreboard).state
  const { value: data } = useSynced<BolaoData | null>(bolaoPath(room), null)
  const { value: reader } = useSynced<ReaderStatus | null>(roomData(room, 'bolaoLeitor'), null)
  useTick(1000)

  const r = data?.rodada
  const phase = phaseOf(r, now())
  const running = phase === 'aberta' || phase === 'fechada'
  const sides = running && r ? r : sidesOf(state, sb)
  const words = wordsFor(sides.a, sides.b)
  const sum = totals(betsOf(data))
  const left = r ? closeTime(r) - now() : Infinity
  const mes = monthKey(now())
  const top = ranking(data, mes)
  const setSide = (s: SideId, p: Partial<Side>) => update((x) => ({ ...x, [s]: { ...x[s], ...p } }))

  // botões da rodada valem na hora, mesmo no modo ensaio
  const act = (fn: (e: RoomEngine) => Promise<unknown>) => async () => {
    const e = getEngine(room)
    await e.ready()
    await fn(e).catch((err) => console.error('[overlay] bolão', err))
  }

  const fresh = !!reader && now() - reader.t < 60_000
  const conn = (id: 'tw' | 'sb'): { s: ConnState; info?: string } =>
    fresh ? { s: reader[id] ?? 'off', info: reader[`${id}Info`] } : { s: 'off' }

  return (
    <div className="stack">
      <div className="sub-card stack-sm">
        {running && (
          <>
            <b>{phase === 'aberta' ? `Palpites abertos${Number.isFinite(left) ? `, fecham em ${formatDuration(left + 999)}` : ''}` : 'Palpites encerrados. Quem venceu?'}</b>
            <span className="muted small">
              {SIDES.map((s) => `${sides[s].name}: ${fmt(sum.sum[s])} pontos (${sum.count[s]})`).join(' · ')}
            </span>
          </>
        )}
        {phase === 'fim' && r?.winner && <b>Venceu {r[r.winner].name}. Pontos pagos.</b>}
        {phase === 'anulada' && <b>Rodada anulada. Ninguém ganhou nem perdeu.</b>}

        {!running && (
          <button className="btn huge primary" onClick={act(openRound)}><Icon name="play" /> Abrir palpites</button>
        )}
        {phase === 'aberta' && (
          <button className="btn huge primary" onClick={act(closeRound)}><Icon name="pause" /> Fechar palpites</button>
        )}
        {phase === 'fechada' && (
          <div className="teams">
            {SIDES.map((s) => (
              <button key={s} className="btn huge" style={{ borderColor: sides[s].color, borderWidth: 3 }} onClick={act((e) => setWinner(e, s))}>
                <Icon name="trophy" /> {sides[s].name}
              </button>
            ))}
          </div>
        )}
        <div className="row wrap">
          {phase === 'fim' && <button className="btn" onClick={act(undoWinner)}><Icon name="reset" size={18} /> Errei o vencedor, desfazer</button>}
          {running && r && (
            <>
              <button className="btn danger" onClick={() => confirm('Anular esta rodada? Ninguém ganha nem perde pontos.') && act(cancelRound)()}>Anular rodada</button>
              {phase === 'aberta' && <button className="btn" onClick={() => addTestBets(room, r, now())}>Pôr palpites de teste</button>}
            </>
          )}
        </div>
      </div>

      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} />
      <div className="segmented">
        <button className={state.view === 'bolao' ? 'active' : ''} onClick={() => update({ view: 'bolao' })}>Palpites</button>
        <button className={state.view === 'ranking' ? 'active' : ''} onClick={() => update({ view: 'ranking' })}>Ranking do mês</button>
      </div>

      <Field label="Pergunta">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>
      <Toggle
        label={`Usar nomes e cores do Placar (${sb.left.name} x ${sb.right.name})`}
        checked={state.fromScoreboard}
        onChange={(fromScoreboard) => update({ fromScoreboard })}
      />
      <div className="teams">
        {SIDES.map((s) => (
          <div key={s} className="team-card stack-sm" style={{ borderColor: sidesOf(state, sb)[s].color }}>
            {state.fromScoreboard ? (
              <b>{sidesOf(state, sb)[s].name}</b>
            ) : (
              <div className="row">
                <input className="input grow" value={state[s].name} onChange={(e) => setSide(s, { name: e.target.value })} aria-label="Nome" />
                <input type="color" className="color" value={state[s].color} onChange={(e) => setSide(s, { color: e.target.value })} aria-label="Cor" />
              </div>
            )}
            <input className="input" placeholder="Palavra no chat (opcional)" value={state[s].word} onChange={(e) => setSide(s, { word: e.target.value })} aria-label="Palavra no chat" />
          </div>
        ))}
      </div>
      <p className="muted small">
        O chat escreve <b>{state.command} {words[0]} 200</b> ou <b>{state.command} {words[1]} 200</b>. Também vale 1 ou 2 no lugar
        do nome, e "tudo" ou "metade" no lugar do valor. Quem palpita de novo troca o palpite.
        {running && ' Mudanças de nome, tempo e comando valem na próxima rodada.'}
      </p>
      <div className="row wrap">
        <Field label="Fecha sozinho em (segundos, 0 = não)">
          <input className="input" type="number" min={0} step={30} value={state.secs} onChange={(e) => update({ secs: Math.max(0, Number(e.target.value) || 0) })} />
        </Field>
        <Field label="Saldo no começo do mês">
          <input className="input" type="number" min={10} step={100} value={state.start} onChange={(e) => update({ start: Math.max(0, Number(e.target.value) || 0) })} />
        </Field>
        <Field label="Comando">
          <input className="input" value={state.command} onChange={(e) => update({ command: e.target.value.replace(/\s/g, '') })} />
        </Field>
      </div>

      <div className="sub-card stack-sm">
        <b>De onde ler o chat</b>
        <Field label="Canal da Twitch">
          <input className="input" placeholder="ex.: seucanal" value={state.twitch} onChange={(e) => update({ twitch: e.target.value })} />
        </Field>
        {state.twitch && <Conn {...(twitchChannel(state.twitch) ? conn('tw') : { s: 'erro' as const, info: 'nome de canal inválido' })} />}
        <Toggle label="YouTube e Kick, pelo Streamer.bot" checked={state.streamerbot} onChange={(streamerbot) => update({ streamerbot })} />
        {state.streamerbot && (
          <>
            <Conn {...conn('sb')} />
            <p className="muted small">
              O Streamer.bot é um programa grátis que fica aberto no PC da live. Entre nele com suas contas do YouTube e do
              Kick e confira se o WebSocket Server está ligado, sem senha (em Servers/Clients).
            </p>
            <Field label="Endereço do Streamer.bot">
              <input className="input" value={state.sbAddress} onChange={(e) => update({ sbAddress: e.target.value })} />
            </Field>
          </>
        )}
        <p className="muted small">
          Quem lê é a fonte do OBS{fresh && reader.kind === 'painel' ? '. Agora, sem OBS, quem está lendo é um painel aberto' : ', então deixe o OBS aberto no PC da live'}.
        </p>
      </div>

      <div className="sub-card stack-sm">
        <b>Ranking do mês ({top.length})</b>
        {top.length === 0 && <span className="muted small">Ninguém pontuou ainda.</span>}
        {top.slice(0, 10).map((w, i) => (
          <div key={w.key} className="row"><span className="grow">{i + 1}. {w.n}</span><b>{fmt(w.p)}</b></div>
        ))}
        {top.length > 0 && !running && (
          <button className="btn danger" onClick={() => confirm('Zerar o ranking deste mês? Não dá para desfazer.') && resetMonth(room, mes)}>Zerar ranking</button>
        )}
      </div>
      <PositionPicker moduleId="bolao" value={state.pos} onChange={(pos) => update({ pos })} />
    </div>
  )
}

function Conn({ s, info }: { s: ConnState; info?: string }) {
  return <p className={`runner ${s === 'ok' ? 'ok' : 'off'}`}><i /> {info ?? CONN[s]}</p>
}
