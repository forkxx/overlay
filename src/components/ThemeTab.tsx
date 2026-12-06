import { useEffect, useRef, useState } from 'react'
import { THEMES, themeClass, useAppearance } from '../appearance'
import { useRoom } from '../sync/RoomContext'

/** Placar e timer de exemplo desenhados com cada tema (em zoom de 2x para dar para ver). */
function Sample({ theme }: { theme: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.15)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 960))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="theme-sample" aria-hidden ref={box}>
      <div className={`ov-stage pv-stage ${theme}`} style={{ transform: `scale(${scale})`, width: 960, height: 540 }}>
        <div className="ov-anchor ov-top-center">
          <div className="scoreboard is-visible">
            <div className="sb-team sb-left" style={{ ['--team' as string]: '#3b82f6' }}>
              <span className="sb-name">Azul</span>
              <span className="sb-score">2</span>
            </div>
            <div className="sb-title">MD3</div>
            <div className="sb-team sb-right" style={{ ['--team' as string]: '#ef4444' }}>
              <span className="sb-score">1</span>
              <span className="sb-name">Verm</span>
            </div>
          </div>
        </div>
        <div className="ov-placed pl-l pl-b" style={{ left: 40, bottom: 40 }}>
          <div className="timer is-visible">
            <div className="timer-label">Tempo</div>
            <div className="timer-value">12:47</div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Aba "Visual": temas prontos que mudam todos os overlays de uma vez. */
export function ThemeTab() {
  const { room } = useRoom()
  const { appearance, setTheme } = useAppearance(room)
  return (
    <div className="stack">
      <p className="muted">Um toque muda cantos, sombras, fontes e cores de todos os overlays juntos. As cores dos times continuam as suas.</p>
      <div className="theme-grid">
        {THEMES.map((t) => (
          <button
            key={t.id}
            className={`theme-card ${appearance.theme === t.id ? 'active' : ''}`}
            onClick={() => setTheme(t.id)}
            aria-pressed={appearance.theme === t.id}
          >
            <Sample theme={themeClass(t.id)} />
            <span className="theme-name">
              {t.name}
              {appearance.theme === t.id && <span className="pill-on">ativo</span>}
            </span>
            <span className="muted small">{t.desc}</span>
          </button>
        ))}
      </div>
      <p className="muted small">O tamanho, a transparência e a posição de cada overlay ficam na aba dele, em "Tamanho, transparência e posição".</p>
    </div>
  )
}
