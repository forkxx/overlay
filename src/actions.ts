import { MODULES } from './modules/registry'
import { asList } from './modules/types'
import type { ScoreboardState } from './modules/scoreboard'
import { timerPause, timerPlay, type TimerState } from './modules/timer'
import { bumpCounter, type CounterItem, type CounterState } from './modules/contador'
import { fireTransition, type TransitionState } from './modules/transicao'
import { raffleNames, spinRaffle, type RaffleState } from './modules/sorteio'
import { cancelRound, closeRound, openRound, setWinner, sidesOf } from './modules/bolao/ops'
import type { BolaoState } from './modules/bolao'
import { closeQueue, nextPlayer, openQueue, skipPlayer } from './modules/fila/ops'
import type { RoomEngine } from './sync/engine'

/**
 * Ações que podem ser disparadas sem abrir a aba do overlay:
 * atalhos de teclado, botões do Stream Deck, links e automações.
 * O id vai na URL e no comando do Stream Deck, então não mude ids que já existem.
 */
export interface Action {
  id: string
  label: string
  group: string
  run: (e: RoomEngine) => Promise<void>
}

type Vis = { visible?: boolean }
const hasVisible = (id: string) => typeof (MODULES.find((m) => m.id === id)?.defaults as Vis)?.visible === 'boolean'

function score(side: 'left' | 'right', d: number) {
  return (e: RoomEngine) =>
    e.update<ScoreboardState>('placar', (s) => ({ ...s, [side]: { ...s[side], score: Math.max(0, s[side].score + d) } }))
}

/** Lista de ações com os nomes atuais (times, contadores). */
export function listActions(e: RoomEngine): Action[] {
  const sb = e.get<ScoreboardState>('placar')
  const pool = sidesOf(e.get<BolaoState>('bolao'), sb)
  const counters = asList<CounterItem>(e.get<CounterState>('contador').items)
  const out: Action[] = [
    { id: 'placar-esq-mais', group: 'Placar', label: `+1 ${sb.left.name}`, run: score('left', 1) },
    { id: 'placar-dir-mais', group: 'Placar', label: `+1 ${sb.right.name}`, run: score('right', 1) },
    { id: 'placar-esq-menos', group: 'Placar', label: `−1 ${sb.left.name}`, run: score('left', -1) },
    { id: 'placar-dir-menos', group: 'Placar', label: `−1 ${sb.right.name}`, run: score('right', -1) },
    {
      id: 'placar-inverter',
      group: 'Placar',
      label: 'Inverter lados',
      run: (e) => e.update<ScoreboardState>('placar', (s) => ({ ...s, left: s.right, right: s.left })),
    },
    {
      id: 'placar-zerar',
      group: 'Placar',
      label: 'Zerar placar',
      run: (e) =>
        e.update<ScoreboardState>('placar', (s) => ({ ...s, left: { ...s.left, score: 0 }, right: { ...s.right, score: 0 } })),
    },
    {
      id: 'timer-play-pause',
      group: 'Timer',
      label: 'Iniciar / pausar timer',
      run: (e) => e.update<TimerState>('timer', (s) => (s.running ? timerPause(s, e.now()) : timerPlay(s, e.now()))),
    },
    {
      id: 'timer-zerar',
      group: 'Timer',
      label: 'Zerar timer',
      run: (e) => e.update<TimerState>('timer', (s) => ({ ...s, running: false, startedAt: null, elapsedMs: 0 })),
    },
    {
      id: 'transicao',
      group: 'Telas',
      label: 'Disparar transição',
      run: (e) => e.update<TransitionState>('transicao', (s) => fireTransition(s, e.now())),
    },
    {
      id: 'sorteio-girar',
      group: 'Telas',
      label: 'Girar sorteio',
      run: (e) =>
        e.update<RaffleState>('sorteio', (s) => (raffleNames(s).length >= 2 ? spinRaffle(s, e.now()) : s)),
    },
    { id: 'bolao-abrir', group: 'Bolão', label: 'Abrir palpites', run: openRound },
    { id: 'bolao-fechar', group: 'Bolão', label: 'Fechar palpites', run: closeRound },
    { id: 'bolao-venceu-1', group: 'Bolão', label: `Venceu ${pool.a.name}`, run: (e) => setWinner(e, 'a') },
    { id: 'bolao-venceu-2', group: 'Bolão', label: `Venceu ${pool.b.name}`, run: (e) => setWinner(e, 'b') },
    { id: 'bolao-anular', group: 'Bolão', label: 'Anular rodada', run: cancelRound },
    { id: 'fila-abrir', group: 'Fila', label: 'Abrir a fila', run: openQueue },
    { id: 'fila-fechar', group: 'Fila', label: 'Fechar a fila', run: closeQueue },
    { id: 'fila-proximo', group: 'Fila', label: 'Chamar o próximo', run: nextPlayer },
    { id: 'fila-pular', group: 'Fila', label: 'Pular quem está na vez', run: skipPlayer },
    {
      id: 'esconder-tudo',
      group: 'Telas',
      label: 'Esconder tudo',
      run: async (e) => {
        await Promise.all(
          MODULES.filter((m) => e.get<Vis>(m.id).visible === true).map((m) =>
            e.update<Vis>(m.id, (s) => ({ ...s, visible: false })),
          ),
        )
      },
    },
  ]
  counters.forEach((c, i) => {
    out.push(
      { id: `contador-${i + 1}-mais`, group: 'Contador', label: `+1 ${c.label}`, run: (e) => e.update<CounterState>('contador', (s) => bumpCounter(s, c.id, 1)) },
      { id: `contador-${i + 1}-menos`, group: 'Contador', label: `−1 ${c.label}`, run: (e) => e.update<CounterState>('contador', (s) => bumpCounter(s, c.id, -1)) },
    )
  })
  for (const m of MODULES) {
    if (!hasVisible(m.id)) continue
    const set = (v: boolean | 'toggle') => (e: RoomEngine) =>
      e.update<Vis>(m.id, (s) => ({ ...s, visible: v === 'toggle' ? !s.visible : v }))
    out.push(
      { id: `alternar-${m.id}`, group: 'Mostrar / esconder', label: `${m.name}: mostrar ou esconder`, run: set('toggle') },
      { id: `mostrar-${m.id}`, group: 'Mostrar / esconder', label: `${m.name}: mostrar`, run: set(true) },
      { id: `esconder-${m.id}`, group: 'Mostrar / esconder', label: `${m.name}: esconder`, run: set(false) },
    )
  }
  return out
}

export function findAction(e: RoomEngine, id: string) {
  return listActions(e).find((a) => a.id === id)
}

/** Roda uma ação pelo id. Resolve false se ela não existe. */
export async function runAction(e: RoomEngine, id: string): Promise<boolean> {
  await e.ready()
  const a = findAction(e, id)
  if (!a) return false
  await a.run(e)
  return true
}
