import { useMemo } from 'react'
import { listActions } from '../actions'
import { asList, uid } from '../modules/types'
import { getEngine } from '../sync/engine'
import { TRIGGERS, type Rule } from '../sync/executor'
import { useSynced } from '../sync/hooks'
import { roomData } from '../sync/room'
import { useRoom } from '../sync/RoomContext'
import { Icon } from './Icon'
import { Toggle } from './ui'
import { useRunner } from './useRunner'

const EXAMPLES: Omit<Rule, 'id'>[] = [
  { on: true, when: 'timer-fim', n: 0, action: 'mostrar-ja-volto', secs: 0 },
  { on: true, when: 'intervalo', n: 15, action: 'mostrar-redes', secs: 20 },
  { on: false, when: 'placar-pontos', n: 2, action: 'mostrar-encerramento', secs: 0 },
]

/** Aba "Automações": regras "quando X, faça Y". */
export function AutomationsTab() {
  const { room } = useRoom()
  const { value, set } = useSynced<Rule[]>(roomData(room, 'automacoes'), [])
  const rules = asList<Rule>(value)
  const { obs, leader } = useRunner()
  // a lista de ações usa os nomes atuais (times, contadores)
  const actions = useMemo(() => listActions(getEngine(room)), [room, value]) // eslint-disable-line react-hooks/exhaustive-deps
  const groups = [...new Set(actions.map((a) => a.group))]
  const patch = (i: number, p: Partial<Rule>) => set(rules.map((r, j) => (j === i ? { ...r, ...p } : r)))

  return (
    <div className="stack">
      <p className="muted">
        Regras que rodam sozinhas enquanto você joga. Quem executa é o OBS (precisa de pelo menos um overlay aberto nele);
        sem OBS, este painel assume enquanto estiver aberto.
      </p>
      <div className={`runner ${obs > 0 ? 'ok' : leader ? 'warn' : 'off'}`}>
        <i />
        {obs > 0
          ? `Rodando no OBS (${obs} ${obs === 1 ? 'fonte conectada' : 'fontes conectadas'})`
          : leader
            ? 'Nenhum OBS conectado: rodando neste painel enquanto ele estiver aberto'
            : 'Nenhum OBS conectado agora'}
      </div>

      {rules.map((r, i) => {
        const trig = TRIGGERS.find((t) => t.value === r.when) ?? TRIGGERS[0]
        return (
          <div key={r.id} className={`sub-card stack-sm rule ${r.on ? '' : 'is-off'}`}>
            <div className="row">
              <Toggle label={r.on ? 'Ligada' : 'Desligada'} checked={r.on} onChange={(on) => patch(i, { on })} />
              <span className="grow" />
              <button className="btn icon-btn danger" onClick={() => set(rules.filter((_, j) => j !== i))} aria-label="Apagar regra">
                <Icon name="trash" size={18} />
              </button>
            </div>
            <div className="rule-line">
              <span className="rule-k">Quando</span>
              <select className="input grow" value={r.when} onChange={(e) => patch(i, { when: e.target.value as Rule['when'] })}>
                {TRIGGERS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              {trig.n && (
                <input
                  className="input rule-n"
                  type="number"
                  min={1}
                  value={r.n || ''}
                  onChange={(e) => patch(i, { n: Math.max(1, Number(e.target.value) || 1) })}
                  aria-label={trig.n}
                />
              )}
            </div>
            <div className="rule-line">
              <span className="rule-k">Então</span>
              <select className="input grow" value={r.action} onChange={(e) => patch(i, { action: e.target.value })}>
                <option value="">Escolha uma ação…</option>
                {groups.map((g) => (
                  <optgroup key={g} label={g}>
                    {actions.filter((a) => a.group === g).map((a) => (
                      <option key={a.id} value={a.id}>{a.label}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            {r.action.startsWith('mostrar-') && (
              <div className="rule-line">
                <span className="rule-k">Por</span>
                <input
                  className="input rule-n"
                  type="number"
                  min={0}
                  value={r.secs || ''}
                  placeholder="—"
                  onChange={(e) => patch(i, { secs: Math.max(0, Number(e.target.value) || 0) })}
                  aria-label="Segundos na tela"
                />
                <span className="muted small">segundos e depois esconde (vazio = fica até você esconder)</span>
              </div>
            )}
          </div>
        )
      })}

      <div className="row wrap">
        <button className="btn primary" onClick={() => set([...rules, { id: uid(), on: true, when: 'timer-fim', n: 0, action: '', secs: 0 }])}>
          <Icon name="plus" size={18} /> Nova regra
        </button>
        {rules.length === 0 && (
          <button className="btn" onClick={() => set(EXAMPLES.map((x) => ({ ...x, id: uid() })))}>
            Começar com exemplos
          </button>
        )}
      </div>
    </div>
  )
}
