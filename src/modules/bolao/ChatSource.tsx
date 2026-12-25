import type { Updater } from '../../sync/hooks'
import { useSynced } from '../../sync/hooks'
import { useRoom } from '../../sync/RoomContext'
import { roomData } from '../../sync/room'
import { Field, Toggle } from '../../components/ui'
import type { BolaoState } from './index'
import type { ReaderStatus } from './reader'
import { twitchChannel, type ConnState } from './chat'

const CONN: Record<ConnState, string> = { off: 'desligado', conectando: 'conectando…', ok: 'lendo o chat', erro: 'sem conexão' }

/** De onde ler o chat. A configuração é uma só (fica no Bolão) e vale também para a Fila. */
export function ChatSource({ state, update, now }: { state: BolaoState; update: Updater<BolaoState>; now: () => number }) {
  const { room } = useRoom()
  const { value: reader } = useSynced<ReaderStatus | null>(roomData(room, 'bolaoLeitor'), null)
  const fresh = !!reader && now() - reader.t < 60_000
  const conn = (id: 'tw' | 'sb'): { s: ConnState; info?: string } =>
    fresh ? { s: reader[id] ?? 'off', info: reader[`${id}Info`] } : { s: 'off' }

  return (
    <div className="sub-card stack-sm">
      <b>De onde ler o chat (Bolão e Fila)</b>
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
  )
}

function Conn({ s, info }: { s: ConnState; info?: string }) {
  return <p className={`runner ${s === 'ok' ? 'ok' : 'off'}`}><i /> {info ?? CONN[s]}</p>
}
