import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { OverlayProps } from '../types'
import { bracketBg, buildBracket, BYE, type BracketState, type MatchView, type RoundView, type Slot } from './index'
import { Icon } from '../../components/Icon'
import { PlayerName } from './PlayerName'
import { Embers } from '../../components/Embers'

/** Número que rola para cima (ou para baixo) quando muda. */
function Roll({ value, on }: { value: number; on: boolean }) {
  const prev = useRef(value)
  const [anim, setAnim] = useState<{ from: number; to: number; id: number } | null>(null)
  useEffect(() => {
    if (prev.current === value) return
    if (on) setAnim({ from: prev.current, to: value, id: Date.now() })
    prev.current = value
  }, [value, on])
  if (!anim || !on) return <>{value}</>
  const up = anim.to > anim.from
  return (
    <span className="bk-roll">
      <span key={anim.id} className={`bk-roll-track ${up ? 'is-up' : 'is-down'}`} onAnimationEnd={() => setAnim(null)}>
        <span>{up ? anim.from : anim.to}</span>
        <span>{up ? anim.to : anim.from}</span>
      </span>
    </span>
  )
}

/** Quem saiu deste jogo como vencedor (inclusive quem passou direto). */
const winnerOf = (m: MatchView): string | null => {
  if (m.auto) return (m.top === BYE ? m.bottom : m.top) || null
  if (!m.top || !m.bottom || !m.r.w) return null
  return m.r.w === 1 ? m.top : m.bottom
}

interface Fx {
  lines: boolean
  roll: boolean
  live: string | null
}

function Match({ m, final, state, fx, hasIn, straight }: { m: MatchView; final?: boolean; state: BracketState; fx: Fx; hasIn: boolean; straight: boolean }) {
  const row = (name: Slot, score: number, win: boolean, lose: boolean) => (
    <div className={`bk-team-row ${win ? 'is-win' : ''} ${lose ? 'is-lose' : ''} ${name === BYE ? 'is-bye' : ''}`}>
      {name ? <PlayerName name={name} state={state} /> : <span className="bk-name">{name === BYE ? '—' : 'a definir'}</span>}
      <b className="bk-score">{name && !m.auto ? <Roll value={score} on={fx.roll} /> : ''}</b>
    </div>
  )
  const empty = m.top === BYE && m.bottom === BYE
  const tw = !m.auto && m.r.w === 1 && !!m.top && !!m.bottom
  const bw = !m.auto && m.r.w === 2 && !!m.top && !!m.bottom
  const live = fx.live === m.key && !!m.top && !!m.bottom && !m.auto
  const fed = typeof m.top === 'string' || typeof m.bottom === 'string'
  return (
    <div className={`bk-match ${final ? 'is-final' : ''} ${empty ? 'is-empty' : ''} ${m.auto ? 'is-auto' : ''} ${live ? 'is-live' : ''}`}>
      {live && <span className="bk-live-tag">Ao vivo</span>}
      {row(m.top, m.r.a, tw || (m.auto && m.bottom === BYE && !!m.top), bw)}
      {row(m.bottom, m.r.b, bw || (m.auto && m.top === BYE && !!m.bottom), tw)}
      {fx.lines && hasIn && fed && !empty && <i className="bk-glow bk-glow-in" />}
      {fx.lines && straight && winnerOf(m) && <i className="bk-glow bk-glow-out" />}
    </div>
  )
}

function Column({ round, index, hasIn, final, state, fx }: { round: RoundView; index: number; hasIn: boolean; final?: boolean; state: BracketState; fx: Fx }) {
  const groups: MatchView[][] = []
  const step = round.feed === 'pair' ? 2 : 1
  for (let i = 0; i < round.matches.length; i += step) groups.push(round.matches.slice(i, i + step))
  const straight = round.feed === 'straight'
  return (
    <div className={`bk-col ${hasIn ? 'has-in' : ''}`} style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="bk-round">{round.name}</div>
      <div className="bk-col-body">
        {groups.map((g, i) => (
          <div key={i} className={`bk-pair ${step === 1 ? 'is-single' : ''} ${straight ? 'is-straight' : ''}`}>
            {g.map((m) => <Match key={m.key} m={m} final={final} state={state} fx={fx} hasIn={hasIn} straight={straight} />)}
            {fx.lines && step === 2 && g.map((m, k) => (winnerOf(m) ? <i key={m.key} className={`bk-glow bk-glow-pair ${k ? 'is-bottom' : 'is-top'}`} /> : null))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function BracketOverlay({ state }: OverlayProps<BracketState>) {
  const b = buildBracket(state)
  const outer = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)

  // Chaves grandes não cabem na tela: diminui tudo por igual até caber.
  useLayoutEffect(() => {
    const fit = () => {
      const el = box.current
      if (!el) return
      el.style.width = '100%'
      el.style.height = '100%'
      el.style.transform = ''
      const s = Math.min(1, el.clientHeight / el.scrollHeight, el.clientWidth / el.scrollWidth)
      if (s < 1) {
        el.style.width = `${100 / s}%`
        el.style.height = `${100 / s}%`
        el.style.transform = `scale(${s})`
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    if (outer.current) ro.observe(outer.current)
    document.fonts?.ready.then(fit).catch(() => {})
    return () => ro.disconnect()
  })

  const embers = state.embers !== false
  const bg = bracketBg(state.bg)
  const fx: Fx = { lines: state.fxLines !== false, roll: state.fxRoll !== false, live: state.live || null }
  const double = b.mode === 'double'
  const view = double ? state.view ?? 'all' : 'all'
  const rows = (rounds: RoundView[]) => Math.max(1, rounds[0]?.matches.length ?? 1)
  const dense = b.slots >= 16 || double

  const champ = (index: number) => (
    <div className="bk-col bk-champ-col" style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="bk-round">Campeão</div>
      <div className="bk-col-body">
        <div className={`bk-champ ${b.champion ? 'is-set' : ''}`}>
          {fx.lines && b.champion && <i className="bk-glow bk-glow-in bk-glow-champ" />}
          <Icon name="trophy" size={56} />
          <span>{b.champion ? <PlayerName name={b.champion} state={state} /> : '?'}</span>
        </div>
      </div>
    </div>
  )
  const finals = (start: number, hasIn: boolean) => (
    <>
      {b.finals.map((r, i) => (
        <Column key={r.name} round={r} index={start + i} hasIn={hasIn || i > 0} final state={state} fx={fx} />
      ))}
      {champ(start + b.finals.length)}
    </>
  )
  const section = (rounds: RoundView[], tail: ReactNode, kind: string) => (
    <div className={`bk-cols bk-${kind}`} style={{ '--rows': rows(rounds), flexGrow: rows(rounds) } as CSSProperties}>
      {rounds.map((r, i) => (
        <Column
          key={r.name}
          round={r}
          index={i}
          hasIn={i > 0}
          final={!double && i === rounds.length - 1}
          state={state}
          fx={fx}
        />
      ))}
      {tail}
    </div>
  )

  return (
    <div className={`ov-full-dim bracket-wrap ${state.visible ? 'is-visible' : ''} ${embers ? 'has-embers' : ''} ${bg ? `bkbg-${bg}` : ''}`}>
      {bg && <div className="bk-dots"><i /></div>}
      {embers && <Embers active={state.visible} />}
      <div ref={outer} className={`bracket ${dense ? 'bk-dense' : ''} ${double ? 'bk-double' : ''}`}>
        <div ref={box} className="bk-fit">
          {state.title && <div className="bk-title">{state.title}</div>}
          <div className="bk-tree">
            {!double && section(b.winners, champ(b.winners.length), 'winners')}
            {double && view !== 'losers' && section(b.winners, finals(b.winners.length, true), 'winners')}
            {double && view !== 'winners' && b.losers.length > 0 && section(b.losers, view === 'losers' ? finals(b.losers.length, false) : null, 'losers')}
          </div>
        </div>
      </div>
    </div>
  )
}
