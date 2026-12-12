import { useSynced, useServerNow, useTick } from '../sync/hooks'
import { roomData } from '../sync/room'
import { useRoom } from '../sync/RoomContext'

/** Quantos OBS estão conectados na sala e se algum painel está executando as automações. */
export function useRunner() {
  const { room } = useRoom()
  const now = useServerNow()
  useTick(5000)
  const { value: obsMap, loaded } = useSynced<Record<string, { t: number }> | null>(room ? roomData(room, 'obs') : null, null)
  const { value: lider } = useSynced<{ id: string; kind: string; t: number } | null>(room ? roomData(room, 'lider') : null, null)
  const obs = Object.values(obsMap ?? {}).filter((x) => x && now() - Number(x.t) < 60_000).length
  const leader = !!lider && lider.kind === 'painel' && now() - lider.t < 15_000
  return { obs, leader, loaded }
}
