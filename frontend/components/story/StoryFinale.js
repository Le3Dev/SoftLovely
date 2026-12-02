import { useEffect, useRef } from 'react'
import { motion, useTransform, useSpring, useInView } from 'framer-motion'
import { useScrollProgress, useSafeReducedMotion, HEART_PATH } from '../../lib/scrollMotion'
import { Starfield } from './StoryKit'
import { useCanvasScene } from './fx2-canvas'

/* ══════════════════════════════════════════════════
   CAPÍTULO FINAL — "continua..."
   Uma chuva de corações cai e, aos poucos, cada um encontra o seu lugar
   para desenhar as iniciais do casal (ou um coração, sem nomes).
   Toque na imagem: os corações se espalham e voltam a se juntar.
   Embaixo, o fio vermelho dá o laço final.
══════════════════════════════════════════════════ */

const KNOT = 'M-10 168 C80 176, 150 182, 200 170 C170 140, 110 100, 130 55 C145 18, 195 24, 200 62 C205 24, 255 18, 270 55 C290 100, 230 140, 200 170 C250 182, 320 176, 410 168'
const COLORS = ['#FF4D7A', '#FF8FA3', '#C9184A', '#FFC2D1']
const MAX_HEARTS = 420

function makeSprites() {
  return COLORS.map(c => {
    const s = document.createElement('canvas')
    s.width = s.height = 48
    const x = s.getContext('2d')
    x.scale(2, 2)
    x.fillStyle = c
    x.fill(new Path2D(HEART_PATH))
    return s
  })
}

/* pontos que formam as iniciais (ou o coração) amostrando um canvas auxiliar */
function sampleTargets(w, h, initials) {
  const off = document.createElement('canvas')
  off.width = w; off.height = h
  const x = off.getContext('2d', { willReadFrequently: true })
  x.fillStyle = '#000'
  if (initials) {
    let fs = Math.min(h * 0.8, w)
    x.font = `900 ${fs}px Georgia, 'Times New Roman', serif`
    const tw = x.measureText(initials).width
    const maxW = w * 0.74 /* margem p/ os corações (maiores que o passo) */
    if (tw > maxW) { fs *= maxW / tw; x.font = `900 ${fs}px Georgia, 'Times New Roman', serif` }
    x.textAlign = 'center'; x.textBaseline = 'middle'
    x.fillText(initials, w / 2, h * 0.54)
  } else {
    const k = Math.min(w, h) / 24 * 0.95
    x.translate(w / 2 - 12 * k, h / 2 - 12.2 * k); x.scale(k, k)
    x.fill(new Path2D(HEART_PATH))
  }
  const data = x.getImageData(0, 0, w, h).data
  const collect = step => {
    const pts = []
    for (let yy = step / 2; yy < h; yy += step) for (let xx = step / 2; xx < w; xx += step) {
      if (data[(Math.floor(yy) * w + Math.floor(xx)) * 4 + 3] > 140) pts.push([xx, yy])
    }
    return pts
  }
  let step = 6, pts = collect(step)
  if (pts.length > MAX_HEARTS) { step = Math.ceil(step * Math.sqrt(pts.length / MAX_HEARTS)); pts = collect(step) }
  return { pts, step }
}

function HeartRain({ initials, shared, reduce }) {
  const { canvasRef, sceneRef } = useCanvasScene(({ w, h }) => {
    const sprites = makeSprites()
    const { pts, step } = sampleTargets(w, h, initials)
    const size = Math.max(7, step * 1.45)
    const hearts = pts.map(([tx, ty], i) => ({
      tx, ty,
      x: reduce ? tx : Math.random() * w, y: reduce ? ty : -Math.random() * h * 1.3 - 20,
      vx: (Math.random() - 0.5) * 30, vy: 130 + Math.random() * 150,
      rot: (Math.random() - 0.5) * 1.2, spin: (Math.random() - 0.5) * 1.5,
      gatherAt: 2.2 + Math.random() * 1.4, s: sprites[i % sprites.length], k: 0.8 + Math.random() * 0.5,
    }))
    let t0 = null, lastT = 0
    const scene = {
      poke() { // espalha e junta de novo
        for (const p of hearts) {
          p.vx = (Math.random() - 0.5) * 700; p.vy = -Math.random() * 520 - 80
          p.gatherAt = lastT + 0.7 + Math.random() * 0.7
        }
      },
      draw(ctx, t, dt) {
        if (!reduce) {
          if (!shared.current.active) return
          if (t0 === null) t0 = t
        }
        const tt = reduce ? 9 : t - t0
        lastT = tt
        for (const p of hearts) {
          if (!reduce) {
            if (tt < p.gatherAt) {
              p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 0.8; p.vy += 260 * dt * (p.vy < 0 ? 1 : 0)
              p.rot += p.spin * dt
              if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w }
              if (p.x < -20 || p.x > w + 20) p.x = Math.random() * w
            } else { // mola quase crítica rumo ao lugar certo
              p.vx += ((p.tx - p.x) * 38 - p.vx * 9.5) * dt
              p.vy += ((p.ty - p.y) * 38 - p.vy * 9.5) * dt
              p.x += p.vx * dt; p.y += p.vy * dt
              p.rot *= 1 - Math.min(1, dt * 6)
            }
          }
          const settled = tt >= p.gatherAt + 1.3
          const pulse = settled && !reduce ? 1 + 0.09 * Math.sin(tt * 2.4 + p.tx * 0.03) : 1
          const sz = size * p.k * pulse
          ctx.save()
          ctx.translate(p.x, p.y); ctx.rotate(p.rot)
          ctx.drawImage(p.s, -sz / 2, -sz / 2, sz, sz)
          ctx.restore()
        }
      },
    }
    return scene
  }, { reduce })

  return (
    <canvas ref={canvasRef} role="img" aria-label={initials ? `iniciais ${initials}` : 'um coração formado por muitos corações'}
      className="w-full h-full touch-pan-y cursor-pointer"
      onPointerDown={() => sceneRef.current?.poke?.()} />
  )
}

export function StoryFinale({ totalDays, names }) {
  const ref = useRef(null)
  const reduce = useSafeReducedMotion()
  const seen = useInView(ref, { amount: 0.45 })
  const shared = useRef({ active: false })
  useEffect(() => { if (seen) shared.current.active = true }, [seen])

  const initials = Array.isArray(names) && names.length >= 2 && names[0] && names[1]
    ? `${String(names[0]).trim()[0].toUpperCase()}&${String(names[1]).trim()[0].toUpperCase()}`
    : null

  const raw = useScrollProgress({ target: ref, offset: ['start end', 'center center'] })
  const p = useSpring(raw, { stiffness: 80, damping: 20, restDelta: 0.001 })
  const draw   = useTransform(p, [0.1, 0.85], [0, 1])
  const line1  = useTransform(p, [0.35, 0.6], [0, 1])
  const line2  = useTransform(p, [0.55, 0.85], [0, 1])
  const line2Y = useTransform(p, [0.55, 0.85], [20, 0])
  const footOp = useTransform(p, [0.8, 1], [0, 1])

  return (
    <section ref={ref} data-chapter="continua..." className="story-section px-6 text-center">
      <Starfield className="opacity-60" />
      <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col items-center">
        <div className="relative w-full h-[34svh] min-h-[190px] max-h-[320px]">
          <HeartRain initials={initials} shared={shared} reduce={reduce} />
        </div>

        <svg viewBox="0 0 400 200" className="w-full max-w-[240px] -mt-2 overflow-visible" fill="none" aria-hidden="true">
          <path d={KNOT} stroke="rgba(255,204,213,0.1)" strokeWidth="3" strokeLinecap="round" />
          <motion.path d={KNOT} stroke="var(--tc, #FF4D7A)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ pathLength: draw, filter: 'drop-shadow(0 0 8px rgba(var(--tc-rgb,201,24,74),0.9))' }} />
        </svg>

        <motion.p className="mt-2 text-white/60 text-lg font-semibold" style={{ opacity: line1 }}>e essa história...</motion.p>
        <motion.p className="font-script text-white text-4xl md:text-5xl mt-1 text-balance" style={{ opacity: line2, y: line2Y, textShadow: '0 0 30px rgba(255,77,122,0.55)' }}>
          está só começando
        </motion.p>
        <motion.p className="mt-6 text-white/45 text-xs font-bold uppercase tracking-widest" style={{ opacity: footOp }}>
          {totalDays != null ? `${totalDays.toLocaleString('pt-BR')} ${totalDays === 1 ? 'dia escrito' : 'dias escritos'} · infinitos por vir` : 'infinitos dias por vir'}
        </motion.p>
      </div>
    </section>
  )
}
