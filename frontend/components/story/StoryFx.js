import { useEffect, useRef } from 'react'
import { RESPECT_REDUCED_MOTION } from '../../lib/scrollMotion'

/* ══════════════════════════════════════════════════
   EFEITOS DE PÁGINA — rastro de cursor e fio de leitura
   (sem WebGL; o canvas só anima enquanto há partículas)
══════════════════════════════════════════════════ */

function reducedMotion() {
  return RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/* Rastro de poeira de estrelas/corações que segue o mouse. Desligado em touch. */
export function CursorTrail({ color = '#FF4D7A' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || reducedMotion()) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w = 0, h = 0, raf = 0, last = 0
    const parts = []
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const heart = (x, y, s) => {
      ctx.beginPath()
      ctx.moveTo(x, y + s * 0.35)
      ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.5, y - s, x, y - s * 0.4)
      ctx.bezierCurveTo(x + s * 0.5, y - s, x + s, y - s * 0.4, x, y + s * 0.35)
      ctx.fill()
    }

    const frame = (t) => {
      ctx.clearRect(0, 0, w, h)
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]
        p.life -= 0.022
        if (p.life <= 0) { parts.splice(i, 1); continue }
        p.x += p.vx; p.y += p.vy; p.vy += 0.012
        ctx.globalAlpha = p.life * 0.85
        ctx.fillStyle = p.heart ? color : '#FFE3EA'
        if (p.heart) heart(p.x, p.y, p.s * 1.6)
        else {
          /* estrelinha de 4 pontas */
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 3)
          ctx.fillRect(-p.s * 0.2, -p.s, p.s * 0.4, p.s * 2)
          ctx.fillRect(-p.s, -p.s * 0.2, p.s * 2, p.s * 0.4)
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1
      raf = parts.length ? requestAnimationFrame(frame) : 0
    }

    const move = (e) => {
      const now = performance.now()
      if (now - last < 38) return
      last = now
      parts.push({
        x: e.clientX, y: e.clientY,
        vx: (Math.random() - 0.5) * 0.9, vy: -0.2 - Math.random() * 0.5,
        s: 2.5 + Math.random() * 3, life: 1, heart: Math.random() > 0.55,
      })
      if (parts.length > 40) parts.shift()
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const onVis = () => { if (document.hidden) { parts.length = 0 } }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [color])

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 pointer-events-none" style={{ zIndex: 9990 }} />
}

/* Fio de leitura: linha fina no topo com um coração que corre pelo scroll */
export function ReadingRail() {
  const lineRef = useRef(null)
  const heartRef = useRef(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (lineRef.current) lineRef.current.style.transform = `scaleX(${p})`
      if (heartRef.current) heartRef.current.style.left = `${p * 100}%`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div aria-hidden="true" className="story-rail">
      <span ref={lineRef} className="story-rail-line" />
      <span ref={heartRef} className="story-rail-heart">
        <svg viewBox="0 0 24 24" width="12" height="12"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 5 6.3 5c2 0 3.4 1.1 4.2 2.4h3C14.3 6.100 15.700 5 17.700 5 21 5 23.100 8.300 21.600 11.800 19.500 16.400 12 21 12 21z" fill="currentColor" /></svg>
      </span>
    </div>
  )
}
