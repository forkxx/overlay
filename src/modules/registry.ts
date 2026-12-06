import type { ModuleDef } from './types'
import { scoreboard } from './scoreboard'
import { brb } from './brb'
import { timer } from './timer'

/** Ordem em que aparecem no painel. Adicione novos módulos aqui. */
export const MODULES: ModuleDef[] = [scoreboard, brb, timer]

export function getModule(id: string) {
  return MODULES.find((m) => m.id === id)
}
