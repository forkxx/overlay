import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseBet, phaseOf, profits, settle, undoSettle, wordsFor, resolveAmount, totals } from '../src/modules/bolao/logic.ts'
import type { Bet, BolaoData, Round } from '../src/modules/bolao/logic.ts'
import { parseStreamerbot, parseTwitch, twitchChannel } from '../src/modules/bolao/chat.ts'

const side = (name: string, word = '') => ({ name, word, color: '#fff' })
const round = (p: Partial<Round> = {}): Round => ({
  id: 'r1', mes: '2026-12', status: 'fechada', openedAt: 0, title: '', command: '!palpite', start: 1000, a: side('Azul'), b: side('Vermelho'), ...p,
})
const bet = (n: string, s: 'a' | 'b', v: number): Bet => ({ n, s, v, t: 1 })

test('lê os jeitos de escrever o palpite', () => {
  const r = round()
  const p = (t: string) => parseBet(t, r)
  assert.deepEqual(p('!palpite azul 200'), { side: 'a', amount: 200 })
  assert.deepEqual(p('!PALPITE  Vermelho 1.500'), { side: 'b', amount: 1500 })
  assert.deepEqual(p('!palpite 200 azul'), { side: 'a', amount: 200 })
  assert.deepEqual(p('!palpite 2 50'), { side: 'b', amount: 50 })
  assert.deepEqual(p('!palpite azul tudo'), { side: 'a', amount: 'tudo' })
  assert.deepEqual(p('!palpite azul 2k'), { side: 'a', amount: 2000 })
  assert.deepEqual(p('!palpite azul'), { side: 'a', amount: 100 })
  assert.deepEqual(p('!palpite azul 200 \u{E0000}'), { side: 'a', amount: 200 })
  for (const t of ['!palpite', '!palpite verde 200', '!palpite azul -5', '!palpite azul 0', '!palpites azul 1', 'azul 200', '!palpite azul 1e9'])
    assert.equal(p(t), null, t)
})

test('nomes com espaço, número, acento ou iguais', () => {
  const r = round({ a: side('Time 1'), b: side('São João') })
  assert.deepEqual(parseBet('!palpite time 1', r), { side: 'a', amount: 100 })
  assert.deepEqual(parseBet('!palpite Time 1 300', r), { side: 'a', amount: 300 })
  assert.deepEqual(parseBet('!palpite sao joao 300', r), { side: 'b', amount: 300 })
  assert.deepEqual(wordsFor(side('X'), side('x')), ['1', '2'])
  assert.deepEqual(wordsFor(side('王'), side('Max')), ['1', '2'])
})

test('paga na proporção do risco e conserva os pontos', () => {
  const bets = { t_1: bet('Ana', 'a', 300), t_2: bet('Bia', 'a', 100), k_3: bet('Caio', 'b', 200) }
  assert.deepEqual(profits(bets, 'a'), { t_1: 150, t_2: 50, k_3: -200 })
  assert.deepEqual(profits(bets, 'b'), { t_1: -300, t_2: -100, k_3: 400 })
  assert.equal(totals(bets).odds.b, 3)
  assert.deepEqual(profits({ t_1: bet('Ana', 'a', 300) }, 'b'), { t_1: 0 })
})

test('paga uma vez só, desfaz e deixa trocar o vencedor', () => {
  const d: BolaoData = {
    rodada: round(),
    palpites: { r1: { t_1: bet('Ana', 'a', 1000), k_3: bet('Caio', 'b', 200), x_9: bet('Teste', 'b', 300) } },
  }
  const paid = settle(d, 'b', 5)!
  // Ana perdeu tudo, mas fica com o mínimo de 10%
  assert.equal(paid.pontos!['2026-12'].t_1.p, 100)
  assert.equal(paid.pontos!['2026-12'].k_3.p, 1400)
  assert.equal(paid.pontos!['2026-12'].x_9, undefined)
  assert.equal(settle(paid, 'b', 6), null)
  const back = undoSettle(paid)!
  assert.equal(back.pontos!['2026-12'].t_1.p, 1000)
  assert.equal(back.pontos!['2026-12'].k_3.p, 1000)
  assert.equal(undoSettle(back), null)
  assert.equal(settle(back, 'a', 7)!.pontos!['2026-12'].t_1.p, 1500)
})

test('fecha sozinho e não paga com palpites abertos', () => {
  const r = round({ status: 'aberta', closeAt: 100 })
  assert.equal(phaseOf(r, 99), 'aberta')
  assert.equal(phaseOf(r, 100), 'fechada')
  assert.equal(settle({ rodada: r }, 'a', 50), null)
  assert.equal(resolveAmount(5000, 700), 700)
  assert.equal(resolveAmount('metade', 701), 351)
})

test('mensagens da Twitch, do YouTube e do Kick', () => {
  const l = '@badge-info=;display-name=Fulano;tmi-sent-ts=1700000000000;user-id=42 :fulano!fulano@fulano.tmi.twitch.tv PRIVMSG #canal :!palpite azul 200 :)'
  assert.deepEqual(parseTwitch(l).msg, { key: 't_42', name: 'Fulano', text: '!palpite azul 200 :)', at: 1700000000000 })
  assert.equal(parseTwitch('PING :tmi.twitch.tv').cmd, 'PING')
  assert.equal(parseTwitch(':x.tmi.twitch.tv 366 x #canal :End').cmd, '366')
  assert.equal(twitchChannel('https://www.twitch.tv/Fulano?x=1'), 'fulano')
  const yt = { event: { source: 'YouTube', type: 'Message' }, data: { user: { id: 'UC-1', name: 'Bia' }, message: 'oi', publishedAt: '2026-12-25T00:00:00Z' } }
  assert.deepEqual(parseStreamerbot(JSON.stringify(yt)), { key: 'y_UC-1', name: 'Bia', text: 'oi', at: Date.parse('2026-12-25T00:00:00Z') })
  const kick = { event: { source: 'Kick', type: 'ChatMessage' }, data: { user: { id: '7', login: 'caio', name: 'Caio' }, text: 'oi' } }
  assert.deepEqual(parseStreamerbot(JSON.stringify(kick)), { key: 'k_7', name: 'Caio', text: 'oi', at: undefined })
  assert.equal(parseStreamerbot('lixo'), null)
})
