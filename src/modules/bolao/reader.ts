import type { RoomEngine } from '../../sync/engine'
import { roomData } from '../../sync/room'
import { getStore } from '../../sync/store'
import { readStreamerbot, readTwitch, twitchChannel, type ChatMsg, type ConnState } from './chat'
import type { BolaoState } from './index'
import { balanceOf, closeTime, parseBet, resolveAmount, type Bet, type BolaoData } from './logic'
import { bolaoPath } from './ops'

export interface ReaderStatus {
  t: number
  kind: 'obs' | 'painel'
  tw: ConnState
  twInfo?: string
  sb: ConnState
  sbInfo?: string
}

/**
 * Lê o chat e grava os palpites. Só a página líder da sala lê (normalmente o OBS),
 * para o mesmo palpite não ser gravado por vários aparelhos.
 * `also` recebe todas as mensagens, para outros módulos usarem a mesma conexão.
 */
export function startBolaoReader(room: string, e: RoomEngine, kind: 'obs' | 'painel', isLeader: () => boolean, also?: (m: ChatMsg) => void) {
  const store = getStore()
  let data: BolaoData | null = null
  const unsub = store.subscribe<BolaoData>(bolaoPath(room), (d) => (data = d))
  const statusPath = roomData(room, 'bolaoLeitor')

  const status: Omit<ReaderStatus, 't' | 'kind'> = { tw: 'off', sb: 'off' }
  let lastSent = ''
  let lastBeat = 0
  const publish = () => {
    if (!isLeader()) return
    const json = JSON.stringify(status)
    if (json === lastSent && Date.now() - lastBeat < 20_000) return
    lastSent = json
    lastBeat = Date.now()
    // JSON tira os campos undefined, que o Firebase não aceita
    store.set(statusPath, { ...JSON.parse(json), t: e.now(), kind }).catch(() => {})
  }

  const onMsg = (m: ChatMsg) => {
    also?.(m)
    const r = data?.rodada
    if (!r || (r.status !== 'aberta' && r.status !== 'fechada')) return
    // vale o horário da mensagem: o chat do YouTube chega com atraso
    const at = m.at ?? e.now()
    if (at < r.openedAt || at > closeTime(r)) return
    const bet = parseBet(m.text, r)
    if (!bet) return
    const prev = data?.palpites?.[r.id]?.[m.key]
    if (prev && prev.t > at) return
    const v = resolveAmount(bet.amount, balanceOf(data, r, m.key))
    if (v < 1) return
    const value: Bet = { n: m.name, s: bet.side, v, t: at }
    store.set(`${bolaoPath(room)}/palpites/${r.id}/${m.key}`, value).catch((err) => console.warn('[overlay] palpite', err))
  }

  /** conexões abertas agora, com a configuração que as abriu */
  const conns = { tw: { key: '', stop: () => {} }, sb: { key: '', stop: () => {} } }
  const ensure = (id: 'tw' | 'sb', key: string, open: () => () => void) => {
    if (conns[id].key === key) return
    conns[id].stop()
    conns[id] = { key, stop: key ? open() : () => {} }
  }
  const setState = (id: 'tw' | 'sb') => (s: ConnState, info?: string) => {
    status[id] = s
    status[`${id}Info`] = info
    publish()
  }

  const tick = () => {
    const on = isLeader() && e.loaded
    const s = e.get<BolaoState>('bolao')
    const channel = on ? twitchChannel(s.twitch) : ''
    ensure('tw', channel, () => readTwitch(channel, onMsg, setState('tw')))
    const sb = on && s.streamerbot ? s.sbAddress || '127.0.0.1:8080' : ''
    ensure('sb', sb, () => readStreamerbot(sb, onMsg, setState('sb')))
    if (channel || sb) publish()
  }
  const timer = setInterval(tick, 1500)

  return () => {
    clearInterval(timer)
    unsub()
    conns.tw.stop()
    conns.sb.stop()
  }
}
