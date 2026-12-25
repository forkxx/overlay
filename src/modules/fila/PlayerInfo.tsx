import { RACES, raceIcon } from '../chave'
import { pointsText, type Player } from './logic'

/** Raça (ícone, quando for do Warcraft III) e pontuação. */
export function PlayerInfo({ p, unit }: { p: Player; unit: string }) {
  const race = RACES.find((r) => r.name === p.r)
  const icon = race && raceIcon(race.id)
  return (
    <span className="fl-info">
      {icon ? <img src={icon} alt={p.r} title={p.r} /> : p.r && <span className="fl-race">{p.r}</span>}
      {p.p !== undefined && <span className="fl-pts">{pointsText(p)} <small>{unit}</small></span>}
    </span>
  )
}
