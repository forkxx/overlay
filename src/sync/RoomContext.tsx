import { createContext, useContext } from 'react'
import type { ModuleDef } from '../modules/types'
import { useModuleState } from './hooks'

/** Sala atual e lista de módulos, para um módulo poder ler o estado de outro (ex.: Versus usa o Placar). */
export interface RoomInfo {
  room: string
  modules: ModuleDef[]
}

export const RoomContext = createContext<RoomInfo>({ room: '', modules: [] })

export function useRoom() {
  return useContext(RoomContext)
}

/** Estado de outro módulo da mesma sala. */
export function useOtherModule<T extends object>(mod: ModuleDef<T>) {
  return useModuleState(useRoom().room, mod)
}
