import type { ModuleDef } from './types'
import { scoreboard } from './scoreboard'
import { brb } from './brb'
import { timer } from './timer'
import { versus } from './versus'
import { counter } from './contador'
import { bracket } from './chave'
import { standings } from './tabela'
import { raffle } from './sorteio'
import { music } from './musica'
import { socials } from './redes'
import { challenges } from './desafios'
import { bolao } from './bolao'
import { fila } from './fila'
import { sponsors } from './apoio'
import { outro } from './encerramento'
import { transition } from './transicao'

/**
 * Ordem em que aparecem no painel. Adicione novos módulos aqui.
 * No overlay "Todos juntos" as telas cheias ficam por cima dos cantos (z-index no CSS).
 */
export const MODULES: ModuleDef[] = [
  scoreboard,
  brb,
  timer,
  versus,
  counter,
  challenges,
  bolao,
  fila,
  music,
  socials,
  sponsors,
  standings,
  bracket,
  raffle,
  outro,
  transition,
]

export function getModule(id: string) {
  return MODULES.find((m) => m.id === id)
}
