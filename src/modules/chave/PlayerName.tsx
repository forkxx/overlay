import { RACES, raceIcon, raceKey, type BracketState } from './index'
import { countryName, flagUrl } from '../../components/flags'

/** Nome do jogador com a raça (Warcraft III) e a bandeira antes, quando ligadas. */
export function PlayerName({ name, state, className = 'bk-name' }: { name: string; state: BracketState; className?: string }) {
  const key = raceKey(name)
  const race = state.showRaces ? state.races?.[key] : undefined
  const src = race ? raceIcon(race) : null
  const label = RACES.find((r) => r.id === race)?.name
  const country = state.showFlags ? state.flags?.[key] : undefined
  const flag = country ? flagUrl(country) : null
  return (
    <span className={className}>
      {src && <img className="bk-race" src={src} alt={label} title={label} />}
      {flag && <img className="bk-flag" src={flag} alt={countryName(country!)} title={countryName(country!)} />}
      <span className="bk-name-text">{name}</span>
    </span>
  )
}
