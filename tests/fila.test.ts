import { test } from 'node:test'
import assert from 'node:assert/strict'
import { argsOf, callNext, finishCurrent, publicName, queueOf, readPlayer, sendToEnd, skipCurrent, undoCall } from '../src/modules/fila/logic.ts'
import type { FilaData, Player } from '../src/modules/fila/logic.ts'
import { buildIndex } from '../src/modules/fila/topbr.ts'

const idx = buildIndex(
  {
    campos: ['idExterno', 'elo', 'posicaoMundial', 'faccao', 'extras'],
    entradas: [
      ['PaTo#12362', 2520, 41, 'Elfo Noturno', { outrasRacas: [{ faccao: 'Humano', elo: 2296 }] }],
      ['Frost#1', 1500, 1, 'Orc', 0],
      ['Frost#2', 900, 1, 'Humano', 0],
      ['Time 100#5', 1100, 1, 'Orc', 0],
    ],
  },
  { 'PaTo#12362': ['PaTo', null] },
)
const read = (text: string, chat = 'Fulano') => readPlayer(text, chat, 'wc3', idx)
const p = (n: string, o: number): Player => ({ n, c: n, o })
const names = (d: FilaData | null) => queueOf(d).map((x) => x.n)
const base = (): FilaData => ({ aberta: true, lista: { a: p('A', 1), b: p('B', 2), c: p('C', 3) } })

test('comando', () => {
  assert.equal(argsOf('!jogar', '!jogar'), '')
  assert.equal(argsOf(' !JOGAR  PaTo orc \u{E0000}', '!jogar'), 'PaTo orc')
  assert.equal(argsOf('!jogaria', '!jogar'), null)
  assert.equal(argsOf('vou !jogar', '!jogar'), null)
  assert.equal(argsOf('oi', ''), null)
})

test('raça e pontos vêm do Top BR', () => {
  const pato = { n: 'PaTo', r: 'Elfo Noturno', p: 2520, top: true }
  assert.deepEqual(read('', 'pato'), pato)
  assert.deepEqual(read('pato'), pato)
  assert.deepEqual(read('PATO#12362'), pato)
  assert.deepEqual(read('pato 100'), pato)
  assert.deepEqual(read('pato humano'), { n: 'PaTo', r: 'Humano', p: 2296, top: true })
  assert.deepEqual(read('time 100'), { n: 'Time 100', r: 'Orc', p: 1100, top: true })
})

test('quem não está no Top BR diz raça e pontos', () => {
  assert.deepEqual(read(''), { n: 'Fulano' })
  assert.deepEqual(read('Zé da Silva orc 1500'), { n: 'Zé da Silva', r: 'Orc', p: 1500 })
  assert.deepEqual(read('Zé 1500 elfo noturno'), { n: 'Zé', r: 'Elfo Noturno', p: 1500 })
  assert.deepEqual(read('ud'), { n: 'Fulano', r: 'Morto-vivo' })
  assert.deepEqual(read('pato#999 orc'), { n: 'pato#999', r: 'Orc' })
  // dois jogadores com o mesmo nick: não dá para saber qual é
  assert.deepEqual(read('frost'), { n: 'frost' })
  assert.equal(read('frost#2').p, 900)
  assert.deepEqual(readPlayer('Ana hu 1200', 'x', 'wc3', null), { n: 'Ana', r: 'Humano', p: 1200 })
})

test('nick digitado fora do Top BR não vai para a tela', () => {
  assert.equal(publicName({ n: 'ofensa', c: 'Chat', o: 1 }), 'Chat')
  assert.equal(publicName({ n: 'PaTo', c: 'Chat', o: 1, top: true }), 'PaTo')
})

test('chamar, pular, terminar e desfazer', () => {
  const one = callNext(base())!
  assert.equal(one.agora?.n, 'A')
  assert.deepEqual(names(one), ['B', 'C'])
  const two = callNext(one)!
  assert.equal(two.agora?.n, 'B')
  assert.deepEqual(names(two), ['C'])
  assert.deepEqual([undoCall(two)!.agora?.n, names(undoCall(two))], ['A', ['B', 'C']])
  assert.deepEqual([undoCall(one)!.agora, names(undoCall(one))], [undefined, ['A', 'B', 'C']])

  const skip = skipCurrent(one, 100)!
  assert.deepEqual([skip.agora?.n, names(skip)], ['B', ['C', 'A']])
  assert.deepEqual([undoCall(skip)!.agora?.n, names(undoCall(skip))], ['A', ['B', 'C']])

  const chosen = callNext(base(), 'c')!
  assert.deepEqual([chosen.agora?.n, names(chosen)], ['C', ['A', 'B']])
  assert.deepEqual(names(sendToEnd(base(), 'a', 0)), ['B', 'C', 'A'])
  assert.equal(finishCurrent(one)!.agora, undefined)
  assert.equal(undoCall(finishCurrent(one)!), null)
})

test('fila vazia não quebra', () => {
  assert.equal(callNext({}), null)
  assert.equal(skipCurrent({}, 1), null)
  assert.equal(finishCurrent({}), null)
  const alone = skipCurrent({ agora: { ...p('A', 1), key: 'a' } }, 5)!
  assert.deepEqual([alone.agora, names(alone)], [undefined, ['A']])
})
