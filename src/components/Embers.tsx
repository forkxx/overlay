import { useEffect, useRef } from 'react'

interface Ember {
  x: number
  y: number
  vy: number
  r: number
  life: number
  max: number
  phase: number
  sway: number
  hue: number
}

/**
 * Brasas subindo do pé da tela, desenhadas num canvas (leve para o OBS).
 * Só anima enquanto `active`; ao desligar, para o loop.
 */
export function Embers({ active, density = 1 }: { active: boolean; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !active) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    let w = 0
    let h = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const spawn = (anyHeight: boolean): Ember => {
      const max = 4 + Math.random() * 5
      return {
        x: Math.random() * w,
        y: anyHeight ? Math.random() * h : h + 10,
        vy: 30 + Math.random() * 70,
        r: 1 + Math.random() * Math.random() * 3.6,
        life: anyHeight ? Math.random() * max : 0,
        max,
        phase: Math.random() * Math.PI * 2,
        sway: 10 + Math.random() * 30,
        hue: 15 + Math.random() * 30,
      }
    }
    const count = Math.round(((w * h) / 1920 / 1080) * 140 * density) || 90
    const embers = Array.from({ length: count }, () => spawn(true))

    let raf = 0
    let last = performance.now()
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i]
        e.life += dt
        e.y -= e.vy * dt
        const x = e.x + Math.sin(e.phase + e.life * 1.3) * e.sway
        const k = e.life / e.max
        if (k >= 1 || e.y < -20) {
          embers[i] = spawn(false)
          continue
        }
        // acende rápido, apaga devagar e cintila
        const flicker = 0.75 + 0.25 * Math.sin(e.life * 12 + e.phase)
        const alpha = Math.min(1, k * 6) * (1 - k) * flicker
        const g = ctx.createRadialGradient(x, e.y, 0, x, e.y, e.r * 4)
        g.addColorStop(0, `hsla(${e.hue + 20}, 100%, 75%, ${alpha})`)
        g.addColorStop(0.3, `hsla(${e.hue}, 100%, 55%, ${alpha * 0.6})`)
        g.addColorStop(1, `hsla(${e.hue}, 100%, 45%, 0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x, e.y, e.r * 4, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      ctx.clearRect(0, 0, w, h)
    }
  }, [active, density])

  return <canvas ref={ref} className="embers" aria-hidden />
}
