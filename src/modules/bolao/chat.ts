/** Leitura do chat: Twitch direto; YouTube e Kick pelo Streamer.bot aberto no mesmo PC. */

export interface ChatMsg {
  /** id único do espectador, com a plataforma na frente (t_, y_, k_) */
  key: string
  name: string
  text: string
  /** horário em que foi enviada, se a plataforma informar */
  at?: number
}

export type ConnState = 'off' | 'conectando' | 'ok' | 'erro'
export type OnState = (s: ConnState, info?: string) => void

/** Chaves do Firebase não aceitam . # $ / [ ] */
const safeId = (id: unknown) => String(id ?? '').replace(/[.#$/[\]\s]/g, '_')

function make(prefix: string, id: unknown, name: unknown, text: unknown, at?: number): ChatMsg | null {
  const n = String(name ?? '').trim()
  const key = safeId(id || n.toLowerCase())
  if (!key || !n || typeof text !== 'string') return null
  return { key: `${prefix}_${key}`, name: n.slice(0, 25), text, at: at && Number.isFinite(at) ? at : undefined }
}

/** "https://twitch.tv/Fulano" ou "@Fulano" -> "fulano" */
export function twitchChannel(raw: string) {
  const c = raw.trim().replace(/^.*twitch\.tv\//i, '').replace(/^[@#]/, '').split(/[/?]/)[0].toLowerCase()
  return /^[a-z0-9_]{2,25}$/.test(c) ? c : ''
}

export function parseTwitch(line: string): { cmd: string; msg?: ChatMsg } {
  const m = /^(?:@(\S+) )?(?::(\S+) )?(\S+)(?: (.*))?$/.exec(line)
  if (!m) return { cmd: '' }
  const [, rawTags = '', prefix = '', cmd, params = ''] = m
  if (cmd !== 'PRIVMSG') return { cmd }
  const tags = Object.fromEntries(rawTags.split(';').map((t) => [t.slice(0, t.indexOf('=')), t.slice(t.indexOf('=') + 1)]))
  const i = params.indexOf(' :')
  const login = prefix.split('!')[0]
  // só mensagens deste canal (no chat compartilhado vêm também as dos outros)
  if (tags['source-room-id'] && tags['source-room-id'] !== tags['room-id']) return { cmd }
  const msg = make('t', tags['user-id'] || login, tags['display-name'] || login, i < 0 ? '' : params.slice(i + 2), Number(tags['tmi-sent-ts']))
  return { cmd, msg: msg ?? undefined }
}

export function parseStreamerbot(raw: string): ChatMsg | null {
  let p: { timeStamp?: string; event?: { source?: string; type?: string }; data?: Record<string, any> }
  try {
    p = JSON.parse(raw)
  } catch {
    return null
  }
  const { event: ev, data: d } = p ?? {}
  if (!ev || !d) return null
  const u = d.user ?? {}
  const name = u.name || u.login
  if (ev.source === 'YouTube' && ev.type === 'Message') return make('y', u.id, name, d.message, Date.parse(d.publishedAt))
  if (ev.source === 'Kick' && ev.type === 'ChatMessage') return make('k', u.id, name, d.text)
  return null
}

/** WebSocket que reconecta sozinho, esperando cada vez mais (até 30 s). */
function connect(url: string, h: { open: (ws: WebSocket) => void; data: (s: string, ws: WebSocket) => void; state: OnState; fail: string }) {
  let ws: WebSocket | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let tries = 0
  let stopped = false
  const start = () => {
    if (stopped) return
    if (tries === 0) h.state('conectando')
    let sock: WebSocket
    try {
      sock = ws = new WebSocket(url)
    } catch {
      h.state('erro', 'endereço inválido')
      return
    }
    sock.onopen = () => h.open(sock)
    sock.onmessage = (e) => {
      if (stopped || sock !== ws) return
      tries = 0
      h.data(String(e.data), sock)
    }
    sock.onclose = () => {
      if (stopped || sock !== ws) return
      h.state('erro', h.fail)
      timer = setTimeout(start, Math.min(30_000, 1000 * 2 ** tries++))
    }
  }
  start()
  return () => {
    stopped = true
    clearTimeout(timer)
    ws?.close()
    h.state('off')
  }
}

/** Entra no chat da Twitch só para ler, sem conta. */
export function readTwitch(channel: string, onMsg: (m: ChatMsg) => void, state: OnState) {
  return connect('wss://irc-ws.chat.twitch.tv:443', {
    fail: 'sem conexão com a Twitch, tentando de novo',
    state,
    open: (ws) => {
      ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands')
      ws.send('PASS leitura')
      ws.send(`NICK justinfan${Math.floor(10_000 + Math.random() * 80_000)}`)
      ws.send(`JOIN #${channel}`)
    },
    data: (raw, ws) => {
      for (const line of raw.split('\r\n')) {
        if (!line) continue
        const { cmd, msg } = parseTwitch(line)
        if (cmd === 'PING') ws.send('PONG :tmi.twitch.tv')
        else if (cmd === 'RECONNECT') ws.close()
        // 366 = fim da lista de nomes: entrou no canal
        else if (cmd === '366' || cmd === 'ROOMSTATE') state('ok')
        else if (msg) onMsg(msg)
      }
    },
  })
}

export function readStreamerbot(address: string, onMsg: (m: ChatMsg) => void, state: OnState) {
  const host = address.trim().replace(/^wss?:\/\//, '').replace(/\/+$/, '') || '127.0.0.1:8080'
  return connect(`ws://${host}/`, {
    fail: 'não achei o Streamer.bot neste PC, tentando de novo',
    state,
    open: (ws) =>
      ws.send(JSON.stringify({ request: 'Subscribe', id: 'bolao', events: { YouTube: ['Message'], Kick: ['ChatMessage'] } })),
    data: (raw) => {
      const msg = parseStreamerbot(raw)
      if (msg) return onMsg(msg)
      try {
        const r = JSON.parse(raw)
        if (r.id === 'bolao') r.status === 'ok' ? state('ok') : state('erro', 'o Streamer.bot recusou: desligue a senha do WebSocket Server')
      } catch {
        /* outra mensagem */
      }
    },
  })
}
