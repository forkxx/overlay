import type { OverlayProps } from '../types'
import { buildRounds, roundName, type BracketState, type MatchView } from './index'
import { Icon } from '../../components/Icon'

function Match({ m, final }: { m: MatchView; final?: boolean }) {
  const row = (name: string | null, score: number, win: boolean, lose: boolean) => (
    <div className={`bk-team-row ${win ? 'is-win' : ''} ${lose ? 'is-lose' : ''}`}>
      <span className="bk-name">{name ?? 'a definir'}</span>
      <b className="bk-score">{name ? score : ''}</b>
    </div>
  )
  return (
    <div className={`bk-match ${final ? 'is-final' : ''}`}>
      {row(m.top, m.r.a, m.r.w === 1, m.r.w === 2)}
      {row(m.bottom, m.r.b, m.r.w === 2, m.r.w === 1)}
    </div>
  )
}

export function BracketOverlay({ state }: OverlayProps<BracketState>) {
  const { rounds, champion } = buildRounds(state)
  return (
    <div className={`ov-full-dim bracket-wrap ${state.visible ? 'is-visible' : ''}`}>
      <div className={`bracket bk-size-${state.size}`}>
        {state.title && <div className="bk-title">{state.title}</div>}
        <div className="bk-cols">
          {rounds.map((round, ri) => {
            const last = ri === rounds.length - 1
            const pairs: MatchView[][] = []
            for (let i = 0; i < round.length; i += 2) pairs.push(round.slice(i, i + 2))
            return (
              <div key={ri} className={`bk-col ${ri > 0 ? 'has-in' : ''}`} style={{ animationDelay: `${ri * 0.12}s` }}>
                <div className="bk-round">{roundName(ri, rounds.length)}</div>
                <div className="bk-col-body">
                  {last ? (
                    <div className="bk-pair is-single"><Match m={round[0]} final /></div>
                  ) : (
                    pairs.map((p, i) => (
                      <div key={i} className="bk-pair">
                        {p.map((m) => <Match key={m.key} m={m} />)}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )
          })}
          <div className="bk-col bk-champ-col" style={{ animationDelay: `${rounds.length * 0.12}s` }}>
            <div className="bk-round">Campeão</div>
            <div className="bk-col-body">
              <div className={`bk-champ ${champion ? 'is-set' : ''}`}>
                <Icon name="trophy" size={56} />
                <span>{champion ?? '?'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
