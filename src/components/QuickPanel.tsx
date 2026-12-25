import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useRunner } from './useRunner'
import { MODULES } from '../modules/registry'
import { asList } from '../modules/types'
import { useModuleState, useServerNow, useSynced, type Updater } from '../sync/hooks'
import { useRoom } from '../sync/RoomContext'
import { Icon, type IconName } from './Icon'
import { Num } from './Num'
import type { ScoreboardState } from '../modules/scoreboard'
import type { BrbState } from '../modules/brb'
import { timerPause, timerPlay, type TimerState } from '../modules/timer'
import { bumpCounter, type CounterItem, type CounterState } from '../modules/contador'
import { fireTransition, type TransitionState } from '../modules/transicao'
import { queueOf, type FilaData } from '../modules/fila/logic'
import { filaPath, nextPlayer } from '../modules/fila/ops'
import { getEngine } from '../sync/engine'
import { raffleNames, spinRaffle, type RaffleState } from '../modules/sorteio'

type Any = Record<string, unknown>

/** Quantos OBS estão conectados (para o botão dizer "chegou no OBS"). */
const ObsCount = createContext(0)

function Big({
  children,
  onClick,
  color,
  active,
  icon,
  small,
  disabled,
}: {
  children: ReactNode
  onClick: () => unknown
  color?: string
  active?: boolean
  icon?: IconName
  small?: boolean
  disabled?: boolean
}) {
  const obs = useContext(ObsCount)
  const [status, setStatus] = useState<'' | 'sending' | 'ok'>('')
  useEffect(() => {
    if (status !== 'ok') return
    const id = setTimeout(() => setStatus(''), 1600)
    return () => clearTimeout(id)
  }, [status])
  const click = () => {
    navigator.vibrate?.(15)
    const r = onClick()
    if (r instanceof Promise) {
      setStatus('sending')
      r.then(() => setStatus('ok'), () => setStatus(''))
    }
  }
  return (
    <button
      className={`qb ${active ? 'is-on' : ''} ${small ? 'qb-small' : ''} ${status ? 'is-' + status : ''}`}
      style={color ? { ['--qc' as string]: color } : undefined}
      onClick={click}
      disabled={disabled}
    >
      {icon && <Icon name={icon} size={small ? 20 : 28} />}
      <span>{children}</span>
      {status && (
        <span className="qb-status" role="status">
          {status === 'sending' ? 'enviando…' : obs > 0 ? '✓ chegou no OBS' : '✓ salvo'}
        </span>
      )}
    </button>
  )
}

/** Tela de botões grandes: usa o celular como um Stream Deck. */
export function QuickPanel() {
  const { room } = useRoom()
  const now = useServerNow()
  // MODULES é fixo, então a ordem dos hooks nunca muda.
  const all = MODULES.map((m) => ({ mod: m, ...useModuleState<Any>(room, m) }))
  const get = <T,>(id: string) => {
    const x = all.find((a) => a.mod.id === id)!
    return { state: x.state as unknown as T, update: x.update as unknown as Updater<T> }
  }

  const sb = get<ScoreboardState>('placar')
  const brb = get<BrbState>('ja-volto')
  const timer = get<TimerState>('timer')
  const counter = get<CounterState>('contador')
  const tr = get<TransitionState>('transicao')
  const raffle = get<RaffleState>('sorteio')
  const toggles = ['placar', 'timer', 'versus', 'tabela', 'chave', 'encerramento'].map((id) => all.find((a) => a.mod.id === id)!)

  const queue = queueOf(useSynced<FilaData | null>(filaPath(room), null).value)

  const { obs } = useRunner()
  const hideAll = () => {
    navigator.vibrate?.([20, 40, 20])
    all.forEach((a) => typeof a.state.visible === 'boolean' && a.state.visible && a.update({ visible: false }))
  }
  const anyVisible = all.some((a) => a.state.visible === true)
  const score = (side: 'left' | 'right', d: number) =>
    sb.update((s) => ({ ...s, [side]: { ...s[side], score: Math.max(0, s[side].score + d) } }))

  return (
    <ObsCount.Provider value={obs}>
    <div className="quick">
      <p className={`runner ${obs > 0 ? 'ok' : 'off'}`}>
        <i />
        {obs > 0 ? `${obs} ${obs === 1 ? 'fonte do OBS conectada' : 'fontes do OBS conectadas'}` : 'Nenhum OBS conectado nesta sala agora'}
      </p>
      <div className="qgrid">
        {(['left', 'right'] as const).map((side) => (
          <Big key={side} color={sb.state[side].color} onClick={() => score(side, 1)}>
            +1 {sb.state[side].name} <b className="qb-num"><Num value={sb.state[side].score} /></b>
          </Big>
        ))}
        {(['left', 'right'] as const).map((side) => (
          <Big key={side} small onClick={() => score(side, -1)}>−1 {sb.state[side].name}</Big>
        ))}
      </div>

      <div className="qgrid">
        <Big icon="pause" color="#a855f7" active={brb.state.visible} onClick={() => brb.update({ visible: !brb.state.visible })}>
          {brb.state.visible ? 'Voltei' : 'Já volto'}
        </Big>
        <Big
          icon={timer.state.running ? 'pause' : 'play'}
          active={timer.state.running}
          onClick={() => timer.update((s) => (s.running ? timerPause(s, now()) : timerPlay(s, now())))}
        >
          {timer.state.running ? 'Pausar timer' : 'Iniciar timer'}
        </Big>
        <Big icon="zap" color={tr.state.color} onClick={() => tr.update((s) => fireTransition(s, now()))}>Transição</Big>
        <Big
          icon="wheel"
          disabled={raffleNames(raffle.state).length < 2}
          onClick={() => raffle.update((s) => spinRaffle(s, now()))}
        >
          Girar sorteio
        </Big>
        {queue.length > 0 && (
          <Big icon="queue" onClick={() => nextPlayer(getEngine(room))}>Chamar {queue[0].n}</Big>
        )}
      </div>

      {asList<CounterItem>(counter.state.items).length > 0 && (
        <div className="qgrid">
          {asList<CounterItem>(counter.state.items).map((it) => (
            <div key={it.id} className="qpair">
              <Big color={it.color} onClick={() => counter.update((s) => bumpCounter(s, it.id, 1))}>
                +1 {it.label} <b className="qb-num"><Num value={it.value} /></b>
              </Big>
              <Big small onClick={() => counter.update((s) => bumpCounter(s, it.id, -1))}>−1</Big>
            </div>
          ))}
        </div>
      )}

      <span className="field-label">Mostrar / esconder</span>
      <div className="qgrid qgrid-3">
        {toggles.map((t) => (
          <Big key={t.mod.id} small icon={t.mod.icon} active={t.state.visible === true} onClick={() => t.update({ visible: !t.state.visible })}>
            {t.mod.name}
          </Big>
        ))}
      </div>

      <button className="btn huge danger qb-panic" disabled={!anyVisible} onClick={hideAll}>
        <Icon name="eyeOff" /> Esconder tudo
      </button>
    </div>
    </ObsCount.Provider>
  )
}
