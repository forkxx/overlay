import { RACES, raceIcon, raceKey, type BracketState } from './index'

/** Nome do jogador com o ícone da raça (Warcraft III) antes, quando ligado. */
export function PlayerName({ name, state, className = 'bk-name' }: { name: string; state: BracketState; className?: string }) {
  const race = state.showRaces ? state.races?.[raceKey(name)] : undefined
  const src = race ? raceIcon(race) : null
  const label = RACES.find((r) => r.id === race)?.name
  return (
    <span className={className}>
      {src && <img className="bk-race" src={src} alt={label} title={label} />}
      <span className="bk-name-text">{name}</span>
    </span>
  )
}
