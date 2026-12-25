import type { OverlayProps } from '../types'
import { formatDuration } from '../types'
import type { BolaoState } from './index'
import { betsOf, closeTime, fmt, monthKey, phaseOf, profits, ranking, totals, wordsFor, SIDES, type BolaoData } from './logic'
import { bolaoPath, sidesOf } from './ops'
import { Placed, resolvePos } from '../placement'
import { scoreboard } from '../scoreboard'
import { useOtherModule, useRoom } from '../../sync/RoomContext'
import { useSynced, useTick } from '../../sync/hooks'

const monthName = (mes: string) => {
  const [y, m] = mes.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long' })
}

export function BolaoOverlay({ state, now }: OverlayProps<BolaoState>) {
  const { room } = useRoom()
  const { value: data } = useSynced<BolaoData | null>(room ? bolaoPath(room) : null, null)
  const sb = useOtherModule(scoreboard).state
  const t = now()
  const r = data?.rodada
  const phase = phaseOf(r, t)
  useTick(500, state.visible && phase === 'aberta')

  return (
    <Placed pos={resolvePos(state.pos, undefined, { x: 50, y: 100 })}>
      <div className={`ov-pop ov-card bolao ${state.visible ? 'is-visible' : ''}`}>
        {state.view === 'ranking' ? <Ranking data={data} mes={monthKey(t)} /> : pool()}
      </div>
    </Placed>
  )

  function pool() {
    // sem rodada em andamento mostra os lados como estão configurados
    const live = r && phase !== 'anulada' ? r : undefined
    const sides = live ?? sidesOf(state, sb)
    const words = wordsFor(sides.a, sides.b)
    const bets = live ? betsOf(data) : {}
    const sum = totals(bets)
    const command = live?.command ?? state.command
    const winner = phase === 'fim' ? r?.winner : undefined
    const left = live ? closeTime(live) - t : Infinity
    const recent = Object.values(bets).sort((x, y) => y.t - x.t).slice(0, 3)
    const gain = winner ? profits(bets, winner) : {}
    const top = Object.entries(gain).filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1]).slice(0, 3)

    return (
      <>
        <div className="bl-head">
          <span className="ov-label">{live?.title ?? state.title}</span>
          <span
            className={`bl-tag ${phase === 'aberta' ? 'is-open' : winner ? 'is-win' : ''}`}
            style={winner ? { ['--team' as string]: sides[winner].color } : undefined}
          >
            {phase === 'aberta'
              ? Number.isFinite(left) ? `Fecha em ${formatDuration(left + 999)}` : 'Palpites abertos'
              : phase === 'fechada' ? 'Palpites encerrados'
              : winner ? `Venceu ${sides[winner].name}`
              : phase === 'anulada' ? 'Rodada anulada' : 'Em breve'}
          </span>
        </div>
        <div className="bl-sides">
          {SIDES.map((s) => (
            <div
              key={s}
              className={`bl-side bl-${s} ${winner ? (winner === s ? 'is-winner' : 'is-loser') : ''}`}
              style={{ ['--team' as string]: sides[s].color }}
            >
              <div className="bl-name">{sides[s].name}</div>
              <div className="bl-pct">{sum.all ? `${sum.pct[s]}%` : '–'}</div>
              <div className="bl-info">
                {fmt(sum.sum[s])} pontos, {sum.count[s]} {sum.count[s] === 1 ? 'palpite' : 'palpites'}
                {sum.odds[s] > 0 && <b> · paga {sum.odds[s].toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}x</b>}
              </div>
            </div>
          ))}
        </div>
        <div className="bl-bar">
          <i style={{ width: `${sum.pct.a}%`, background: sides.a.color }} />
          <i style={{ width: `${sum.pct.b}%`, background: sides.b.color }} />
        </div>
        <div className="bl-foot">
          {winner ? (
            top.length ? (
              top.map(([k, v]) => <span key={k}><b>{bets[k].n}</b> +{fmt(v)}</span>)
            ) : (
              <span>Sem palpites dos dois lados: ninguém ganha nem perde</span>
            )
          ) : phase === 'fechada' ? (
            <span>{sum.count.a + sum.count.b} palpites valendo {fmt(sum.all)} pontos</span>
          ) : (
            <>
              <span>No chat: <b className="bl-cmd">{command} {words[0]} 200</b> ou <b className="bl-cmd">{command} {words[1]} 200</b></span>
              {recent.length > 0 && (
                <span className="bl-recent">
                  {recent.map((x) => <span key={x.n + x.t}><i style={{ background: sides[x.s].color }} />{x.n} {fmt(x.v)}</span>)}
                </span>
              )}
            </>
          )}
        </div>
      </>
    )
  }
}

function Ranking({ data, mes }: { data: BolaoData | null; mes: string }) {
  const top = ranking(data, mes).slice(0, 5)
  return (
    <>
      <div className="bl-head"><span className="ov-label">Ranking de {monthName(mes)}</span></div>
      {top.length === 0 && <div className="bl-foot"><span>Ninguém pontuou ainda neste mês</span></div>}
      {top.map((w, i) => (
        <div key={w.key} className="bl-rank">
          <span className="bl-pos">{i + 1}</span>
          <span className="bl-who">{w.n}</span>
          <b>{fmt(w.p)}</b>
        </div>
      ))}
    </>
  )
}
