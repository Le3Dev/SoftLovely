import { useEffect, useRef } from 'react'
import { useSafeReducedMotion } from '../../lib/scrollMotion'

/* ══════════════════════════════════════════════════
   fx2 — base de canvas 2D dos capítulos da segunda metade.
   - useCanvasScene: dimensiona (DPR ≤ 2), só anima quando visível
     e com a aba aberta; com "reduzir movimento" desenha 1 quadro.
   - CosmosCanvas: céu com 3 camadas de paralaxe, nebulosas e estrela cadente.
   - OrbitsCanvas: órbitas inclinadas com satélites e um cometa.
══════════════════════════════════════════════════ */

export function useCanvasScene(makeScene, { reduce = false } = {}) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const mk = useRef(makeScene)
  mk.current = makeScene

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let w = 0, h = 0, raf = 0, visible = false, last = 0, t0 = 0

    const paint = (t, dt) => {
      ctx.clearRect(0, 0, w, h)
      sceneRef.current?.draw(ctx, t, dt)
    }
    const loop = now => {
      raf = requestAnimationFrame(loop)
      if (!t0) t0 = now
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
      last = now
      paint((now - t0) / 1000, dt)
    }
    const start = () => {
      if (raf || !visible || reduce || document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }

    const build = () => {
      const r = canvas.getBoundingClientRect()
      w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sceneRef.current = mk.current({ w, h, reduce })
      if (reduce || !raf) paint(0, 0)
    }

    build()
    const ro = new ResizeObserver(build)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop() }, { rootMargin: '80px' })
    io.observe(canvas)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [reduce])

  return { canvasRef, sceneRef }
}

const rand = (a, b) => a + Math.random() * (b - a)

/* ── céu cósmico ── */
export function CosmosCanvas({ progress, className = '' }) {
  const reduce = useSafeReducedMotion()
  const shared = useRef({ p: 0 })
  useEffect(() => {
    if (!progress) return
    shared.current.p = progress.get()
    return progress.on('change', v => { shared.current.p = v })
  }, [progress])

  const { canvasRef } = useCanvasScene(({ w, h }) => {
    const n = w < 500 ? 1 : 1.8
    const layers = [
      { speed: 0.10, size: 0.8, a: 0.45, stars: Array.from({ length: Math.round(40 * n) }, () => ({ x: Math.random() * w, y: Math.random() * h, ph: rand(0, 6) })) },
      { speed: 0.22, size: 1.2, a: 0.7,  stars: Array.from({ length: Math.round(24 * n) }, () => ({ x: Math.random() * w, y: Math.random() * h, ph: rand(0, 6) })) },
      { speed: 0.40, size: 1.9, a: 0.95, stars: Array.from({ length: Math.round(9 * n) },  () => ({ x: Math.random() * w, y: Math.random() * h, ph: rand(0, 6) })) },
    ]
    const blobs = [
      { x: 0.2, y: 0.25, r: 0.55, c: '120,80,220', a: 0.16, s: 0.06 },
      { x: 0.85, y: 0.6, r: 0.5, c: '255,77,122', a: 0.12, s: 0.12 },
      { x: 0.3, y: 0.95, r: 0.6, c: '60,150,230', a: 0.12, s: 0.18 },
    ]
    let comet = null, nextComet = 2.5
    return {
      draw(ctx, t, dt) {
        const p = shared.current.p
        for (const b of blobs) {
          const cy = (b.y - (p - 0.5) * b.s * 2) * h
          const g = ctx.createRadialGradient(b.x * w, cy, 0, b.x * w, cy, b.r * Math.max(w, h) * 0.6)
          g.addColorStop(0, `rgba(${b.c},${b.a})`); g.addColorStop(1, `rgba(${b.c},0)`)
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
        }
        ctx.fillStyle = '#fff'
        for (const L of layers) {
          const off = -p * L.speed * h
          for (const s of L.stars) {
            const y = (((s.y + off) % h) + h) % h
            const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * 1.6 + s.ph)
            ctx.globalAlpha = L.a * tw
            ctx.fillRect(s.x, y, L.size, L.size)
          }
        }
        ctx.globalAlpha = 1
        if (reduce) return
        nextComet -= dt
        if (!comet && nextComet <= 0) {
          comet = { x: rand(w * 0.3, w), y: rand(0, h * 0.35), vx: -rand(380, 520), vy: rand(150, 240), life: 1 }
          nextComet = rand(4, 8)
        }
        if (comet) {
          comet.x += comet.vx * dt; comet.y += comet.vy * dt; comet.life -= dt * 0.9
          if (comet.life <= 0) comet = null
          else {
            const k = 0.09
            const g = ctx.createLinearGradient(comet.x, comet.y, comet.x - comet.vx * k, comet.y - comet.vy * k)
            g.addColorStop(0, `rgba(255,255,255,${comet.life})`); g.addColorStop(1, 'rgba(255,255,255,0)')
            ctx.strokeStyle = g; ctx.lineWidth = 1.6
            ctx.beginPath(); ctx.moveTo(comet.x, comet.y); ctx.lineTo(comet.x - comet.vx * k, comet.y - comet.vy * k); ctx.stroke()
          }
        }
      },
    }
  }, { reduce })

  return <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} />
}

/* ── órbitas em volta do anel (NextChapter) ── */
export function OrbitsCanvas({ ringRatio = 0.26, className = '', style }) {
  const reduce = useSafeReducedMotion()
  const { canvasRef } = useCanvasScene(({ w, h }) => {
    const cx = w / 2, cy = h / 2, base = Math.min(w, h) * ringRatio
    const orbits = [
      { rx: base * 1.28, tilt: -0.35, flat: 0.34, speed: 0.55, n: 1, color: '255,226,122', r: 3.2 },
      { rx: base * 1.5,  tilt: 0.5,   flat: 0.28, speed: -0.38, n: 2, color: '255,255,255', r: 2.4 },
      { rx: base * 1.72, tilt: -0.9,  flat: 0.4,  speed: 0.26, n: 1, color: '255,200,214', r: 2.8 },
    ]
    return {
      draw(ctx, t) {
        for (const o of orbits) {
          ctx.save()
          ctx.translate(cx, cy); ctx.rotate(o.tilt)
          ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1
          ctx.beginPath(); ctx.ellipse(0, 0, o.rx, o.rx * o.flat, 0, 0, Math.PI * 2); ctx.stroke()
          for (let i = 0; i < o.n; i++) {
            const a0 = (reduce ? 1 : t) * o.speed + i * Math.PI
            for (let k = 14; k >= 0; k--) { // cauda
              const a = a0 - Math.sign(o.speed) * k * 0.05
              ctx.globalAlpha = (1 - k / 15) * 0.55
              ctx.fillStyle = `rgb(${o.color})`
              ctx.beginPath(); ctx.arc(Math.cos(a) * o.rx, Math.sin(a) * o.rx * o.flat, o.r * (1 - k / 22), 0, Math.PI * 2); ctx.fill()
            }
          }
          ctx.restore()
        }
        ctx.globalAlpha = 1
      },
    }
  }, { reduce })
  return <canvas ref={canvasRef} aria-hidden="true" className={`absolute pointer-events-none ${className}`} style={style} />
}
