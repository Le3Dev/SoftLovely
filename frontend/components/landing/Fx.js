import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, useInView, useScroll, animate } from 'framer-motion'
import { useSafeReducedMotion } from '../../lib/scrollMotion'

/* ══════════════════════════════════════════════════
   Efeitos autorais da landing — cada um é um "tipo" de
   animação diferente (scramble, magnético, tilt+brilho,
   contador, clip-path ligado ao scroll, céu cintilante).
══════════════════════════════════════════════════ */

const GLYPHS = '·+×*○◇♡abcdefghijklmnopqrstuvwxyz'
const finePointer = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches

/* ── Texto que "se decifra": letras embaralhadas travam da esquerda p/ direita ── */
export function ScrambleText({ text, delay = 0, duration = 1100, className = '', style }) {
  const reduce = useSafeReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [out, setOut] = useState(text)
  const raf = useRef(0)

  const run = () => {
    if (reduce) return
    cancelAnimationFrame(raf.current)
    const t0 = performance.now() + delay
    let last = 0
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / duration))
      if (now - last > 38 || p === 1) {
        last = now
        const lock = Math.floor(p * text.length)
        setOut(text.split('').map((c, i) => (c === ' ' || i < lock ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(''))
      }
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  useEffect(() => { if (inView) run(); return () => cancelAnimationFrame(raf.current) }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span ref={ref} className={className} style={style} aria-label={text} onPointerEnter={() => { if (finePointer()) { delay = 0; run() } }}>
      <span aria-hidden="true">{out}</span>
    </span>
  )
}

/* ── Botão/elemento magnético: acompanha o cursor de leve ── */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 })
  const onMove = e => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => { x.set(0); y.set(0) }
  return (
    <motion.div ref={ref} className={`inline-block ${className}`} style={{ x, y }} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </motion.div>
  )
}

/* ── Card com tilt 3D e brilho que segue o cursor ── */
export function TiltGlow({ children, className = '', glow = 'rgba(255,92,122,0.28)', max = 9 }) {
  const ref = useRef(null)
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })
  const ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })
  const onMove = e => {
    if (e.pointerType !== 'mouse') return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 2 * max)
    rx.set(-(py - 0.5) * 2 * max)
    el.style.setProperty('--mx', `${px * 100}%`)
    el.style.setProperty('--my', `${py * 100}%`)
    el.style.setProperty('--go', '1')
  }
  const leave = () => { rx.set(0); ry.set(0); ref.current?.style.setProperty('--go', '0') }
  return (
    <motion.div ref={ref} className={`relative ${className}`} onPointerMove={onMove} onPointerLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900, transformStyle: 'preserve-3d', '--go': 0 }}>
      {children}
      <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-300"
        style={{ opacity: 'var(--go)', background: `radial-gradient(260px circle at var(--mx,50%) var(--my,50%), ${glow}, transparent 70%)` }} />
    </motion.div>
  )
}

/* ── Contador que sobe até o valor ao entrar na tela ── */
export function CountUp({ to, from = 0, duration = 1.6, pad = 0, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useSafeReducedMotion()
  const [v, setV] = useState(to)
  useEffect(() => {
    if (!inView || reduce) return
    setV(from)
    const c = animate(from, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: n => setV(Math.round(n)) })
    return () => c.stop()
  }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref} className={className}>{String(v).padStart(pad, '0')}</span>
}

/* ── Seção que "abre" com clip-path ligado ao scroll (cantos arredondados → tela cheia) ── */
export function ClipSection({ children, className = '', style, id, from = 7 }) {
  const ref = useRef(null)
  const reduce = useSafeReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 25%'] })
  const clip = useTransform(scrollYProgress, v => {
    const k = reduce ? 1 : Math.min(1, Math.max(0, v))
    const inset = (1 - k) * from
    return `inset(${(1 - k) * 4}% ${inset}% 0% ${inset}% round ${(1 - k) * 56}px)`
  })
  return (
    <motion.section ref={ref} id={id} className={className} style={{ ...style, clipPath: clip, WebkitClipPath: clip }}>
      {children}
    </motion.section>
  )
}

/* ── Céu cintilante em CSS puro; pausa fora da tela ── */
const STARS = Array.from({ length: 46 }, (_, i) => {
  const s = (i * 9301 + 49297) % 233280
  const r = n => ((s * (n + 3)) % 1000) / 1000
  return { x: r(1) * 100, y: r(2) * 100, size: 1 + r(3) * 1.8, d: 2 + r(4) * 4, delay: r(5) * 5, gold: r(6) > 0.78 }
})

export function StarField({ className = '' }) {
  const ref = useRef(null)
  const on = useInView(ref)
  return (
    <div ref={ref} aria-hidden="true" className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      style={{ animationPlayState: on ? 'running' : 'paused' }}>
      {STARS.map((s, i) => (
        <span key={i} className="lp-star" style={{
          left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size,
          background: s.gold ? '#F2D49B' : '#FFE9EE',
          animationDuration: `${s.d}s`, animationDelay: `${s.delay}s`,
          animationPlayState: on ? 'running' : 'paused',
        }} />
      ))}
    </div>
  )
}

/* ── Ícones de traço próprio (no lugar de emojis) ── */
export function Icon({ name, className = 'w-6 h-6' }) {
  const p = {
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.2 2" /></>,
    photo: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10.5" r="1.6" /><path d="m4 17 5-4.5 4 3 3-2.5 4 3.5" /></>,
    note:  <><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></>,
    film:  <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5" /></>,
    share: <><circle cx="6" cy="12" r="2.4" /><circle cx="17.5" cy="6" r="2.4" /><circle cx="17.5" cy="18" r="2.4" /><path d="m8.2 10.9 7.1-3.7M8.2 13.1l7.1 3.7" /></>,
  }[name]
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>
  )
}
