import { useState } from 'react'
import type { ControlProps } from '../types'
import { POSITIONS, formatDuration, type Position } from '../types'
import { timerDisplayMs, timerElapsed, type TimerState } from './index'
import { Field, Toggle } from '../../components/ui'
import { useTick } from '../../sync/hooks'

export function TimerControl({ state, update, now }: ControlProps<TimerState>) {
  useTick(250, state.running)
  const [minutes, setMinutes] = useState(String(Math.round(state.durationMs / 60_000)))

  const play = () => update((s) => ({ ...s, running: true, startedAt: now() }))
  const pause = () =>
    update((s) => ({ ...s, running: false, startedAt: null, elapsedMs: timerElapsed(s, now()) }))
  const reset = () => update((s) => ({ ...s, running: false, startedAt: null, elapsedMs: 0 }))
  const addTime = (ms: number) =>
    update((s) =>
      s.mode === 'countdown'
        ? { ...s, durationMs: Math.max(0, s.durationMs + ms) }
        : { ...s, elapsedMs: Math.max(0, s.elapsedMs + ms) },
    )
  const setDuration = (min: number) =>
    update((s) => ({ ...s, durationMs: min * 60_000, elapsedMs: 0, running: false, startedAt: null }))

  return (
    <div className="stack">
      <div className="timer-display">{formatDuration(timerDisplayMs(state, now()))}</div>

      <div className="row">
        {state.running ? (
          <button className="btn huge grow" onClick={pause}>❚❚ Pausar</button>
        ) : (
          <button className="btn huge primary grow" onClick={play}>▶ Iniciar</button>
        )}
        <button className="btn huge" onClick={reset} aria-label="Reiniciar">↺</button>
      </div>

      <div className="row wrap">
        <button className="btn" onClick={() => addTime(-60_000)}>−1 min</button>
        <button className="btn" onClick={() => addTime(60_000)}>+1 min</button>
        <button className="btn" onClick={() => addTime(5 * 60_000)}>+5 min</button>
      </div>

      <Toggle label="Mostrar na tela" checked={state.visible} onChange={(visible) => update({ visible })} />

      <Field label="Tipo">
        <div className="segmented">
          <button
            className={state.mode === 'countdown' ? 'active' : ''}
            onClick={() => update({ mode: 'countdown', elapsedMs: 0, running: false, startedAt: null })}
          >
            Regressivo
          </button>
          <button
            className={state.mode === 'stopwatch' ? 'active' : ''}
            onClick={() => update({ mode: 'stopwatch', elapsedMs: 0, running: false, startedAt: null })}
          >
            Cronômetro
          </button>
        </div>
      </Field>

      {state.mode === 'countdown' && (
        <Field label="Duração (minutos)">
          <div className="row">
            <input
              className="input grow"
              type="number"
              inputMode="numeric"
              min={0}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
            <button className="btn" onClick={() => setDuration(Number(minutes) || 0)}>Definir</button>
          </div>
        </Field>
      )}

      <Field label="Texto acima do timer">
        <input className="input" value={state.label} onChange={(e) => update({ label: e.target.value })} />
      </Field>
      {state.mode === 'countdown' && (
        <Field label="Texto quando acabar">
          <input className="input" value={state.endText} onChange={(e) => update({ endText: e.target.value })} />
        </Field>
      )}
      <Field label="Posição">
        <select
          className="input"
          value={state.position}
          onChange={(e) => update({ position: e.target.value as Position })}
        >
          {POSITIONS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </Field>
    </div>
  )
}
