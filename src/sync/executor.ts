import { findAction, runAction } from '../actions'
import type { BrbState } from '../modules/brb'
import type { ScoreboardState } from '../modules/scoreboard'
import { timerDisplayMs, type TimerState } from '../modules/timer'
import { asList } from '../modules/types'
import { startBolaoReader } from '../modules/bolao/reader'
import { createFilaReader } from '../modules/fila/reader'
import { getEngine, type RoomEngine } from './engine'
import { roomData } from './room'
import { getStore } from './store'

/** Uma regra "quando X, faça Y". */
export interface Rule {
  id: string
  on: boolean
  when: 'timer-fim' | 'intervalo' | 'placar-pontos' | 'ja-volto-fim'
  /** minutos (intervalo) ou pontos (placar-pontos) */
  n: number
  action: string
  /** segundos na tela (só para ações "mostrar"); 0 = fica até você esconder */
  secs: number
}

export const TRIGGERS: { value: Rule['when']; label: string; n?: string }[] = [
  { value: 'timer-fim', label: 'o timer zerar' },
  { value: 'intervalo', label: 'passar X minutos (repete sempre)', n: 'Minutos' },
  { value: 'placar-pontos', label: 'um time chegar a X pontos', n: 'Pontos' },
  { value: 'ja-volto-fim', label: 'a contagem do Já volto acabar' },
]

export interface Command {
  /** id da ação */
  a: string
  /** horário do servidor em que o comando foi criado */
  t?: number
}

/** Comandos mais velhos que isso são ignorados (ex.: botão apertado com tudo fechado). */
const MAX_AGE = 30_000
const BEAT = 4_000
const STALE = 12_000

const clientId = Math.random().toString(36).slice(2, 10)

interface Leader {
  id: string
  t: number
  kind: 'obs' | 'painel'
}

/**
 * Executor da sala: só uma página por vez (o "líder") roda os comandos do Stream Deck e as automações,
 * para nada acontecer duas vezes. O OBS tem preferência porque fica aberto a live toda; sem OBS, o painel assume.
 * Overlays no OBS também avisam que estão conectados (o painel mostra quantos).
 */
export function startExecutor(room: string, kind: 'obs' | 'painel') {
  const store = getStore()
  const engine = getEngine(room)
  let leader = false
  let stopped = false
  const timers: ReturnType<typeof setInterval>[] = []
  const unsubs: (() => void)[] = []

  // --- presença do OBS
  if (kind === 'obs') {
    const path = roomData(room, `obs/${clientId}`)
    const beat = () => store.set(path, { t: engine.now() }).catch(() => {})
    store.removeOnDisconnect(path)
    beat()
    timers.push(setInterval(beat, 20_000))
  }

  // --- escolha do líder
  const leaderPath = roomData(room, 'lider')
  const claim = async () => {
    if (stopped) return
    const now = engine.now()
    try {
      const ok = await store.transaction<Leader>(leaderPath, (cur) => {
        const free = !cur || cur.id === clientId || now - cur.t > STALE || (kind === 'obs' && cur.kind === 'painel')
        return free ? { id: clientId, t: now, kind } : undefined
      })
      leader = ok
    } catch {
      leader = false
    }
  }
  claim()
  timers.push(setInterval(claim, BEAT))
  unsubs.push(
    store.subscribe<Leader>(leaderPath, (cur) => {
      if (cur && cur.id !== clientId) leader = false
    }),
  )

  // --- comandos (Stream Deck, links)
  const cmdPath = roomData(room, 'comandos')
  const running = new Set<string>()
  unsubs.push(
    store.subscribe<Record<string, Command>>(cmdPath, (cmds) => {
      if (!leader || !cmds) return
      for (const [key, cmd] of Object.entries(cmds)) {
        if (running.has(key)) continue
        running.add(key)
        store
          .remove(`${cmdPath}/${key}`)
          .then(() => {
            const fresh = !cmd?.t || Math.abs(engine.now() - Number(cmd.t)) < MAX_AGE
            if (fresh && typeof cmd?.a === 'string') return runAction(engine, cmd.a)
          })
          .catch((err) => console.warn('[overlay] comando', err))
          .finally(() => running.delete(key))
      }
    }),
  )

  // --- automações
  let rules: Rule[] = []
  unsubs.push(store.subscribe<Rule[]>(roomData(room, 'automacoes'), (v) => (rules = asList<Rule>(v))))
  const auto = new Automations(engine)
  timers.push(setInterval(() => leader && engine.loaded && auto.tick(rules), 500))

  // --- lê o chat: anota os palpites do bolão e quem entra na fila
  const fila = createFilaReader(room, engine)
  unsubs.push(fila.stop, startBolaoReader(room, engine, kind, () => leader && !stopped, fila.onMsg))

  return () => {
    stopped = true
    timers.forEach(clearInterval)
    unsubs.forEach((u) => u())
    if (leader) store.remove(leaderPath).catch(() => {})
    if (kind === 'obs') store.remove(roomData(room, `obs/${clientId}`)).catch(() => {})
  }
}

/** Avalia as regras a cada meio segundo e lembra o que já disparou. */
class Automations {
  private fired = new Map<string, string>()
  private lastRun = new Map<string, number>()
  private lastScore = new Map<string, number>()
  private hideAt: { at: number; action: string }[] = []

  constructor(private e: RoomEngine) {}

  tick(rules: Rule[]) {
    const now = this.e.now()
    for (const r of rules) {
      if (!r.on || !r.action) continue
      const key = this.check(r, now)
      // primeira olhada (página acabou de abrir ou virou líder): só anota, não dispara
      if (!this.fired.has(r.id)) {
        this.fired.set(r.id, key ?? '')
        continue
      }
      if (key !== null && this.fired.get(r.id) !== key) {
        this.fired.set(r.id, key)
        this.fire(r, now)
      }
    }
    const due = this.hideAt.filter((h) => h.at <= now)
    this.hideAt = this.hideAt.filter((h) => h.at > now)
    due.forEach((h) => runAction(this.e, h.action))
  }

  /** Devolve uma "marca" do evento quando a condição bate (a mesma marca não dispara duas vezes). */
  private check(r: Rule, now: number): string | null {
    switch (r.when) {
      case 'timer-fim': {
        const t = this.e.get<TimerState>('timer')
        if (t.mode !== 'countdown' || !t.running || !t.startedAt) return null
        return timerDisplayMs(t, now) <= 0 ? `${t.startedAt}-${t.durationMs}` : null
      }
      case 'ja-volto-fim': {
        const b = this.e.get<BrbState>('ja-volto')
        return b.visible && b.returnAt && now >= b.returnAt ? String(b.returnAt) : null
      }
      case 'intervalo': {
        const every = Math.max(1, Number(r.n) || 15) * 60_000
        const last = this.lastRun.get(r.id)
        if (last === undefined) {
          this.lastRun.set(r.id, now)
          return null
        }
        if (now - last < every) return null
        this.lastRun.set(r.id, now)
        return String(now)
      }
      case 'placar-pontos': {
        const s = this.e.get<ScoreboardState>('placar')
        const top = Math.max(s.left.score, s.right.score)
        const prev = this.lastScore.get(r.id) ?? top
        this.lastScore.set(r.id, top)
        const n = Math.max(1, Number(r.n) || 2)
        if (prev < n && top >= n) return `${s.left.score}-${s.right.score}-${now}`
        return null
      }
    }
    return null
  }

  private fire(r: Rule, now: number) {
    runAction(this.e, r.action)
    if (r.secs > 0 && r.action.startsWith('mostrar-')) {
      const hide = 'esconder-' + r.action.slice('mostrar-'.length)
      if (findAction(this.e, hide)) this.hideAt.push({ at: now + r.secs * 1000, action: hide })
    }
  }
}
