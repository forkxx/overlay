import type { CSSProperties } from 'react'
import type { ControlProps } from '../types'
import {
  BRACKET_BGS,
  bracketBg,
  buildBracket,
  clampSize,
  raceIcon,
  raceKey,
  RACES,
  MAX_SIZE,
  MIN_SIZE,
  type BracketState,
  type MatchResult,
  type RoundView,
} from './index'
import { Field, Toggle } from '../../components/ui'
import { ShowButton } from '../../components/ListTools'
import { useTeams } from '../../components/Teams'
import { Icon } from '../../components/Icon'
import { PlayerName } from './PlayerName'
import { countries, flagUrl, POPULAR_COUNT } from '../../components/flags'

export function BracketControl({ state, update }: ControlProps<BracketState>) {
  const b = buildBracket(state)
  const size = clampSize(state.size)
  const double = b.mode === 'double'
  const { teams } = useTeams()
  const setResult = (key: string, p: Partial<MatchResult>) =>
    update((s) => {
      const cur: MatchResult = Object.assign({ a: 0, b: 0, w: 0 }, (s.results ?? {})[key])
      const next = { ...cur, ...p }
      // terminou o jogo que estava ao vivo: tira o "ao vivo"
      const live = s.live === key && next.w ? '' : s.live ?? ''
      return { ...s, live, results: { ...(s.results ?? {}), [key]: next } }
    })
  const setSize = (n: number) => update({ size: clampSize(n) })
  const players = (state.teams ?? '').split('\n').map((t) => t.trim()).slice(0, size).filter(Boolean)
  const byes = b.slots - size

  const section = (rounds: RoundView[]) =>
    rounds.map((round) => {
      const matches = round.matches.filter((m) => !m.auto)
      if (!matches.length) return null
      return (
        <div key={round.name} className="stack-sm">
          <span className="field-label">{round.name}</span>
          {matches.map((m) => (
            <div key={m.key} className={`bk-ctl ${state.live === m.key ? 'is-live' : ''}`}>
              {m.top && m.bottom && !m.r.w && (
                <button
                  className={`bk-live-btn ${state.live === m.key ? 'active' : ''}`}
                  onClick={() => update({ live: state.live === m.key ? '' : m.key })}
                >
                  ● {state.live === m.key ? 'Ao vivo agora' : 'Marcar ao vivo'}
                </button>
              )}
              {(['top', 'bottom'] as const).map((slot, k) => {
                const name = m[slot]
                const win = m.r.w === k + 1
                const scoreKey = k === 0 ? 'a' : 'b'
                return (
                  <div key={slot} className="bk-ctl-row">
                    <button
                      className={`btn grow bk-team ${win ? 'is-win' : ''}`}
                      disabled={!name}
                      onClick={() => setResult(m.key, { w: win ? 0 : ((k + 1) as 1 | 2) })}
                    >
                      {name ? <PlayerName name={name} state={state} className="bk-ctl-name" /> : 'a definir'}
                    </button>
                    <button className="btn icon-btn" onClick={() => setResult(m.key, { [scoreKey]: Math.max(0, m.r[scoreKey] - 1) })} aria-label="Menos">−</button>
                    <b className="stepper-value">{m.r[scoreKey]}</b>
                    <button className="btn icon-btn" onClick={() => setResult(m.key, { [scoreKey]: m.r[scoreKey] + 1 })} aria-label="Mais">+</button>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )
    })

  return (
    <div className="stack">
      <ShowButton visible={state.visible} onToggle={() => update({ visible: !state.visible })} what="chave" />

      <Field label="Título">
        <input className="input" value={state.title} onChange={(e) => update({ title: e.target.value })} />
      </Field>

      <Field label={`Número de jogadores (${MIN_SIZE} a ${MAX_SIZE})`}>
        <div className="bk-size">
          <button className="btn icon-btn" onClick={() => setSize(size - 1)} disabled={size <= MIN_SIZE} aria-label="Menos">−</button>
          <input
            className="input bk-size-input"
            type="number"
            inputMode="numeric"
            min={MIN_SIZE}
            max={MAX_SIZE}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          />
          <button className="btn icon-btn" onClick={() => setSize(size + 1)} disabled={size >= MAX_SIZE} aria-label="Mais">+</button>
          <div className="segmented seg-4 grow">
            {[4, 8, 16, 32].map((n) => (
              <button key={n} className={size === n ? 'active' : ''} onClick={() => setSize(n)}>{n}</button>
            ))}
          </div>
        </div>
        {byes > 0 && (
          <span className="muted">
            Chave de {b.slots}: {byes} {byes === 1 ? 'jogador passa' : 'jogadores passam'} direto na 1ª rodada.
          </span>
        )}
      </Field>

      <Field label="Fundo">
        <div className="bk-bg-grid">
          {[{ id: '', name: 'Padrão', desc: 'Fundo do tema' }, ...BRACKET_BGS].map((o) => {
            const on = bracketBg(state.bg) === o.id
            return (
              <button key={o.id || 'padrao'} className={`theme-card bk-bg-card ${on ? 'active' : ''}`} onClick={() => update({ bg: o.id })} aria-pressed={on} title={o.desc}>
                <span className={`bk-bg-sample ${o.id ? `bkbg-${o.id}` : ''}`}>
                  {o.id ? <span className="bk-dots" style={{ '--k': 0.6 } as CSSProperties}><i /></span> : <span className="bk-bg-default" />}
                  <span className="bk-bg-acc" />
                </span>
                <span className="theme-name">{o.name}</span>
              </button>
            )
          })}
        </div>
      </Field>

      <Toggle label="Brasas subindo no fundo" checked={state.embers !== false} onChange={(embers) => update({ embers })} />
      <Toggle label="Linha acende quando alguém avança" checked={state.fxLines !== false} onChange={(fxLines) => update({ fxLines })} />
      <Toggle label="Placar girando quando muda" checked={state.fxRoll !== false} onChange={(fxRoll) => update({ fxRoll })} />

      <Field label="Formato">
        <div className="segmented">
          <button className={!double ? 'active' : ''} onClick={() => update({ mode: 'single' })}>Sem losers</button>
          <button className={double ? 'active' : ''} onClick={() => update({ mode: 'double' })}>Com losers</button>
        </div>
      </Field>

      {double && (
        <>
          <Toggle
            label="Jogo extra se quem veio da losers vencer a grande final"
            checked={!!state.reset}
            onChange={(reset) => update({ reset })}
          />
          <Field label="Mostrar na tela">
            <div className="segmented seg-3">
              {([
                ['all', 'Tudo'],
                ['winners', 'Winners'],
                ['losers', 'Losers'],
              ] as const).map(([v, label]) => (
                <button key={v} className={(state.view ?? 'all') === v ? 'active' : ''} onClick={() => update({ view: v })}>{label}</button>
              ))}
            </div>
          </Field>
        </>
      )}

      <Field label="Jogadores, um por linha, na ordem dos jogos (1º x 2º, 3º x 4º...)">
        <textarea className="input" rows={Math.min(size, 8)} value={state.teams} onChange={(e) => update({ teams: e.target.value })} />
      </Field>

      {teams.length > 0 && (
        <button
          className="btn"
          onClick={() => update({ teams: teams.slice(0, size).map((t) => t.name).join('\n'), results: {} })}
        >
          <Icon name="users" size={18} /> Usar os times do cadastro ({Math.min(teams.length, size)} de {size})
        </button>
      )}

      <Toggle label="Mostrar a raça (Warcraft III) antes do nome" checked={!!state.showRaces} onChange={(showRaces) => update({ showRaces })} />
      <Toggle label="Mostrar a bandeira do jogador" checked={!!state.showFlags} onChange={(showFlags) => update({ showFlags })} />
      {(state.showRaces || state.showFlags) && players.length > 0 && (
        <div className="bk-races">
          {players.map((p, i) => {
            const key = raceKey(p)
            const cur = state.races?.[key]
            const flag = state.flags?.[key] ?? ''
            const flagSrc = flag ? flagUrl(flag) : null
            return (
              <div key={`${i}-${p}`} className="bk-race-row">
                <span className="bk-race-player">{p}</span>
                {state.showRaces && (
                  <div className="bk-race-pick">
                    {RACES.map((r) => (
                      <button
                        key={r.id}
                        className={`bk-race-btn ${cur === r.id ? 'active' : ''}`}
                        title={r.name}
                        aria-label={`${p}: ${r.name}`}
                        aria-pressed={cur === r.id}
                        onClick={() =>
                          update((s) => {
                            const races = { ...(s.races ?? {}) }
                            if (races[key] === r.id) delete races[key]
                            else races[key] = r.id
                            return { ...s, races }
                          })
                        }
                      >
                        <img src={raceIcon(r.id) ?? ''} alt="" />
                      </button>
                    ))}
                  </div>
                )}
                {state.showFlags && (
                  <label className="bk-flag-pick">
                    {flagSrc ? <img src={flagSrc} alt="" /> : <span className="bk-flag-empty" />}
                    <select
                      className="input"
                      value={flag}
                      aria-label={`Bandeira de ${p}`}
                      onChange={(e) =>
                        update((s) => {
                          const flags = { ...(s.flags ?? {}) }
                          if (e.target.value) flags[key] = e.target.value
                          else delete flags[key]
                          return { ...s, flags }
                        })
                      }
                    >
                      <option value="">Sem bandeira</option>
                      {countries().map((c, ci) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                          {ci === POPULAR_COUNT - 1 ? ' ─────' : ''}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )
          })}
        </div>
      )}

      <p className="muted">Toque em quem venceu. O vencedor avança sozinho{double ? ' e quem perde na winners cai para a losers' : ''}.</p>
      {section(b.winners)}
      {double && section(b.losers)}
      {double && section(b.finals)}
      {b.champion && (
        <p className="muted">
          Campeão: <b><PlayerName name={b.champion} state={state} className="bk-ctl-name" /></b>
        </p>
      )}
      <button className="btn danger" onClick={() => update({ results: {} })}>Limpar resultados</button>
    </div>
  )
}
