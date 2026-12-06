// Logo do site (HUD): cantos de mira enquadrando um ponto.
export function HudMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <path d="M8 22V8h14M42 8h14v14M56 42v14H42M22 56H8V42" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="32" cy="32" r="9" fill="#00c2a8" />
    </svg>
  )
}

export function Brand() {
  return (
    <h1 className="brand">
      <HudMark />
      <span className="brand-name">HUD</span>
      <span className="brand-sub">overlays da live</span>
    </h1>
  )
}
