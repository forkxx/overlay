import { useEffect, useMemo, useState } from 'react'
import { MODULES } from '../modules/registry'
import { Icon, type IconName } from './Icon'

export interface NavItem {
  id: string
  name: string
  icon: IconName
  group: string
}

/** Grupos do menu. Overlays novos sem grupo caem em "Outros". */
const GROUP_OF: Record<string, string> = {
  placar: 'Partida',
  timer: 'Partida',
  versus: 'Partida',
  contador: 'Partida',
  tabela: 'Partida',
  chave: 'Partida',
  desafios: 'Comunidade',
  sorteio: 'Comunidade',
  musica: 'Comunidade',
  redes: 'Comunidade',
  apoio: 'Comunidade',
  'ja-volto': 'Telas',
  encerramento: 'Telas',
  transicao: 'Telas',
}
const GROUPS = ['Partida', 'Comunidade', 'Telas', 'Outros', 'Ferramentas']

export const TOOL_TABS: NavItem[] = [
  { id: 'botoes', name: 'Botões', icon: 'grid', group: 'Ferramentas' },
  { id: 'times', name: 'Times', icon: 'users', group: 'Ferramentas' },
  { id: 'visual', name: 'Visual', icon: 'palette', group: 'Ferramentas' },
  { id: 'automacoes', name: 'Automações', icon: 'bolt', group: 'Ferramentas' },
  { id: 'streamdeck', name: 'Stream Deck', icon: 'deck', group: 'Ferramentas' },
  { id: 'obs', name: 'Links', icon: 'link', group: 'Ferramentas' },
]

export const NAV_ITEMS: NavItem[] = [
  ...MODULES.map((m) => ({ id: m.id, name: m.name, icon: m.icon, group: GROUP_OF[m.id] ?? 'Outros' })),
  ...TOOL_TABS,
]

/* ---------- favoritos e escondidos (guardados neste aparelho) ---------- */

const KEY = 'overlay:menu'
interface MenuPrefs {
  fav: string[]
  hidden: string[]
}
const DEFAULT_PREFS: MenuPrefs = { fav: ['placar', 'timer', 'ja-volto'], hidden: [] }

function readPrefs(): MenuPrefs {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return DEFAULT_PREFS
  }
}

export function useMenuPrefs() {
  const [prefs, setPrefs] = useState(readPrefs)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs))
    } catch {
      /* sem armazenamento */
    }
  }, [prefs])
  const toggle = (list: 'fav' | 'hidden', id: string) =>
    setPrefs((p) => ({ ...p, [list]: p[list].includes(id) ? p[list].filter((x) => x !== id) : [...p[list], id] }))
  return { prefs, toggleFav: (id: string) => toggle('fav', id), toggleHidden: (id: string) => toggle('hidden', id) }
}

type Prefs = ReturnType<typeof useMenuPrefs>

/* ---------- lista agrupada (usada na barra lateral do PC e no menu do celular) ---------- */

function GroupedList({
  tab,
  onPick,
  menu,
  editing,
  query,
}: {
  tab: string
  onPick: (id: string) => void
  menu: Prefs
  editing: boolean
  query: string
}) {
  const { prefs, toggleFav, toggleHidden } = menu
  const q = query.trim().toLowerCase()
  const visible = (i: NavItem) => (editing || !prefs.hidden.includes(i.id)) && (!q || i.name.toLowerCase().includes(q))
  const favs = prefs.fav.map((id) => NAV_ITEMS.find((i) => i.id === id)).filter((i): i is NavItem => !!i && visible(i))

  const row = (i: NavItem, inFav = false) => {
    const isFav = prefs.fav.includes(i.id)
    const isHidden = prefs.hidden.includes(i.id)
    return (
      <li key={(inFav ? 'f-' : '') + i.id} className={`nav-row ${isHidden ? 'is-hidden' : ''}`}>
        <button
          className={`nav-item ${tab === i.id ? 'active' : ''}`}
          onClick={() => onPick(i.id)}
          aria-current={tab === i.id ? 'page' : undefined}
        >
          <Icon name={i.icon} size={18} />
          <span className="grow">{i.name}</span>
          {isFav && !editing && !inFav && <span className="nav-star" aria-label="favorito">★</span>}
        </button>
        {editing && (
          <>
            <button
              className={`nav-tool ${isFav ? 'on' : ''}`}
              onClick={() => toggleFav(i.id)}
              aria-label={isFav ? `Tirar ${i.name} dos favoritos` : `Fixar ${i.name} nos favoritos`}
              aria-pressed={isFav}
            >
              ★
            </button>
            <button
              className="nav-tool"
              onClick={() => toggleHidden(i.id)}
              aria-label={isHidden ? `Mostrar ${i.name} no menu` : `Esconder ${i.name} do menu`}
              aria-pressed={isHidden}
            >
              <Icon name={isHidden ? 'eyeOff' : 'eye'} size={16} />
            </button>
          </>
        )}
      </li>
    )
  }

  const groups = GROUPS.map((g) => ({ g, items: NAV_ITEMS.filter((i) => i.group === g && visible(i)) })).filter((x) => x.items.length)
  return (
    <div className="nav-groups">
      {favs.length > 0 && !editing && !q && (
        <div>
          <div className="nav-group">Favoritos</div>
          <ul className="nav-list">{favs.map((i) => row(i, true))}</ul>
        </div>
      )}
      {groups.map(({ g, items }) => (
        <div key={g}>
          <div className="nav-group">{g}</div>
          <ul className="nav-list">{items.map((i) => row(i))}</ul>
        </div>
      ))}
      {groups.length === 0 && <p className="muted small">Nada com "{query}".</p>}
    </div>
  )
}

function NavHead({ query, setQuery, editing, setEditing }: { query: string; setQuery: (q: string) => void; editing: boolean; setEditing: (v: boolean) => void }) {
  return (
    <div className="nav-head">
      <label className="nav-search">
        <Icon name="search" size={16} />
        <input
          className="grow"
          type="search"
          placeholder="Buscar overlay…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar overlay"
        />
      </label>
      <button className={`chip ${editing ? 'active' : ''}`} onClick={() => setEditing(!editing)}>
        {editing ? 'Pronto' : 'Editar menu'}
      </button>
      {editing && <p className="muted small nav-hint">★ fixa nos favoritos. O olho tira do menu (o overlay continua funcionando).</p>}
    </div>
  )
}

/** Barra lateral (PC) + barra fixa embaixo e menu completo (celular). */
export function Nav({ tab, setTab, menu }: { tab: string; setTab: (id: string) => void; menu: Prefs }) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(false)
  const [sheet, setSheet] = useState(false)

  const bottom = useMemo(() => {
    const favs = menu.prefs.fav.filter((id) => id !== 'botoes' && !menu.prefs.hidden.includes(id)).slice(0, 3)
    return ['botoes', ...favs].map((id) => NAV_ITEMS.find((i) => i.id === id)).filter((i): i is NavItem => !!i)
  }, [menu.prefs])
  const current = NAV_ITEMS.find((i) => i.id === tab)
  const inBar = bottom.some((i) => i.id === tab)

  useEffect(() => {
    if (!sheet) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheet])

  const pick = (id: string) => {
    setTab(id)
    setSheet(false)
    setQuery('')
  }

  return (
    <>
      <aside className="side-nav" aria-label="Menu">
        <NavHead query={query} setQuery={setQuery} editing={editing} setEditing={setEditing} />
        <GroupedList tab={tab} onPick={pick} menu={menu} editing={editing} query={query} />
        <p className="muted small side-keys">
          Atalhos: aperte <span className="kbd">?</span>
        </p>
      </aside>

      <nav className="bottom-nav" aria-label="Atalhos do menu">
        {bottom.map((i) => (
          <button key={i.id} className={tab === i.id ? 'active' : ''} onClick={() => pick(i.id)}>
            <Icon name={i.icon} size={22} />
            <span>{i.name}</span>
          </button>
        ))}
        <button className={!inBar ? 'active' : ''} onClick={() => setSheet(true)} aria-haspopup="dialog">
          <Icon name={!inBar && current ? current.icon : 'menu'} size={22} />
          <span>{!inBar && current ? current.name : 'Menu'}</span>
        </button>
      </nav>

      {sheet && (
        <div className="sheet-backdrop" onClick={() => setSheet(false)}>
          <div className="sheet" role="dialog" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <b className="grow">Menu</b>
              <button className="btn icon-btn" onClick={() => setSheet(false)} aria-label="Fechar">
                <Icon name="close" size={18} />
              </button>
            </div>
            <NavHead query={query} setQuery={setQuery} editing={editing} setEditing={setEditing} />
            <GroupedList tab={tab} onPick={pick} menu={menu} editing={editing} query={query} />
          </div>
        </div>
      )}
    </>
  )
}
