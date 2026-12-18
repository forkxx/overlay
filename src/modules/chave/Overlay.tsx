import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { OverlayProps } from '../types'
import { buildBracket, BYE, type BracketState, type MatchView, type RoundView, type Slot } from './index'
import { Icon } from '../../components/Icon'
import { PlayerName } from './PlayerName'
import { Embers } from '../../components/Embers'

function Match({ m, final, state }: { m: MatchView; final?: boolean; state: BracketState }) {
  const row = (name: Slot, score: number, win: boolean, lose: boolean) => (
    <div className={`bk-team-row ${win ? 'is-win' : ''} ${lose ? 'is-lose' : ''} ${name === BYE ? 'is-bye' : ''}`}>
      {name ? <PlayerName name={name} state={state} /> : <span className="bk-name">{name === BYE ? '—' : 'a definir'}</span>}
      <b className="bk-score">{name && !m.auto ? score : ''}</b>
    </div>
  )
  const empty = m.top === BYE && m.bottom === BYE
  const tw = !m.auto && m.r.w === 1 && !!m.top && !!m.bottom
  const bw = !m.auto && m.r.w === 2 && !!m.top && !!m.bottom
  return (
    <div className={`bk-match ${final ? 'is-final' : ''} ${empty ? 'is-empty' : ''} ${m.auto ? 'is-auto' : ''}`}>
      {row(m.top, m.r.a, tw || (m.auto && m.bottom === BYE && !!m.top), bw)}
      {row(m.bottom, m.r.b, bw || (m.auto && m.top === BYE && !!m.bottom), tw)}
    </div>
  )
}

function Column({ round, index, hasIn, final, state }: { round: RoundView; index: number; hasIn: boolean; final?: boolean; state: BracketState }) {
  const groups: MatchView[][] = []
  const step = round.feed === 'pair' ? 2 : 1
  for (let i = 0; i < round.matches.length; i += step) groups.push(round.matches.slice(i, i + step))
  return (
    <div className={`bk-col ${hasIn ? 'has-in' : ''}`} style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="bk-round">{round.name}</div>
      <div className="bk-col-body">
        {groups.map((g, i) => (
          <div key={i} className={`bk-pair ${step === 1 ? 'is-single' : ''} ${round.feed === 'straight' ? 'is-straight' : ''}`}>
            {g.map((m) => <Match key={m.key} m={m} final={final} state={state} />)}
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
  const double = b.mode === 'double'
  const view = double ? state.view ?? 'all' : 'all'
  const rows = (rounds: RoundView[]) => Math.max(1, rounds[0]?.matches.length ?? 1)
  const dense = b.slots >= 16 || double

  const champ = (index: number) => (
    <div className="bk-col bk-champ-col" style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="bk-round">Campeão</div>
      <div className="bk-col-body">
        <div className={`bk-champ ${b.champion ? 'is-set' : ''}`}>
          <Icon name="trophy" size={56} />
          <span>{b.champion ? <PlayerName name={b.champion} state={state} /> : '?'}</span>
        </div>
      </div>
    </div>
  )
  const finals = (start: number, hasIn: boolean) => (
    <>
      {b.finals.map((r, i) => (
        <Column key={r.name} round={r} index={start + i} hasIn={hasIn || i > 0} final state={state} />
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
        />
      ))}
      {tail}
    </div>
  )

  return (
    <div className={`ov-full-dim bracket-wrap ${state.visible ? 'is-visible' : ''} ${embers ? 'has-embers' : ''}`}>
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
