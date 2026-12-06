/** Redes conhecidas: cor e um ícone simples. */
export const NETWORKS = {
  instagram: { name: 'Instagram', color: 'linear-gradient(45deg,#f9a825,#e1306c 50%,#8134af)' },
  tiktok: { name: 'TikTok', color: '#111' },
  youtube: { name: 'YouTube', color: '#ff0033' },
  twitch: { name: 'Twitch', color: '#9146ff' },
  kick: { name: 'Kick', color: '#53fc18' },
  x: { name: 'X', color: '#000' },
  discord: { name: 'Discord', color: '#5865f2' },
  site: { name: 'Site', color: '#7c5cff' },
} as const

export type Network = keyof typeof NETWORKS

export function NetworkIcon({ network, size = 40 }: { network: Network; size?: number }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true } as const
  const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  switch (network) {
    case 'instagram':
      return <svg {...p} {...stroke}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></svg>
    case 'youtube':
      return <svg {...p}><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" /><path d="M10 9l5 3-5 3z" fill="#ff0033" /></svg>
    case 'twitch':
      return <svg {...p} {...stroke}><path d="M4 3h16v11l-4 4h-4l-3 3v-3H4z" /><path d="M11 7v4M15 7v4" /></svg>
    case 'tiktok':
      return <svg {...p} {...stroke}><path d="M14 3v12a4 4 0 1 1-4-4" /><path d="M14 3c.5 2.5 2.5 4.5 5 5" /></svg>
    case 'kick':
      return <svg {...p}><path d="M5 3h4v6h2V7h2V5h2V3h4v6h-2v2h-2v2h2v2h2v6h-4v-2h-2v-2h-2v-2H9v6H5z" fill="#111" /></svg>
    case 'x':
      return <svg {...p} {...stroke}><path d="M4 4l16 16M20 4L4 20" /></svg>
    case 'discord':
      return <svg {...p} {...stroke}><path d="M7 7c3-1.5 7-1.5 10 0 1.5 2.5 2.5 5.5 2.5 9-1.5 1.2-3 2-4.5 2.3L14 17M10 17l-1 1.3C7.5 18 6 17.2 4.5 16c0-3.5 1-6.5 2.5-9" /><circle cx="9.5" cy="12.5" r="1" fill="currentColor" /><circle cx="14.5" cy="12.5" r="1" fill="currentColor" /></svg>
    default:
      return <svg {...p} {...stroke}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
  }
}
