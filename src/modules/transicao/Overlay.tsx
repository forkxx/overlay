import { useEffect, useState } from 'react'
import type { OverlayProps } from '../types'
import type { TransitionState } from './index'

/**
 * Toca a animação quando `at` muda. Usa atraso negativo para ficar em sincronia mesmo se o
 * overlay receber o disparo alguns milissegundos depois.
 */
export function TransitionOverlay({ state, now }: OverlayProps<TransitionState>) {
  const [, force] = useState(0)
  const elapsed = state.at ? now() - state.at : Infinity
  const active = elapsed >= 0 && elapsed < state.durationMs

  useEffect(() => {
    if (!active) return
    const id = setTimeout(() => force((n) => n + 1), state.durationMs - elapsed + 50)
    return () => clearTimeout(id)
  }, [active, state.at, state.durationMs, elapsed])

  if (!active) return null
  return (
    <div
      className="transition"
      key={state.at}
      style={{ ['--tc' as string]: state.color, ['--td' as string]: `${state.durationMs}ms`, ['--tdelay' as string]: `${-elapsed}ms` }}
    >
      <div className="tr-band">
        <div className="tr-edge" />
        <div className="tr-core">
          {state.logoUrl ? (
            <img src={state.logoUrl} alt="" />
          ) : (
            <span>
              {state.text}
              <em>{state.accentText}</em>
            </span>
          )}
        </div>
        <div className="tr-edge" />
      </div>
    </div>
  )
}
