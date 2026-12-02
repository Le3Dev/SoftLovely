import { useRef } from 'react'
import { motion, useTransform, useSpring } from 'framer-motion'
import { useScrollProgress, useSafeReducedMotion } from '../../lib/scrollMotion'
import { Eyebrow, HeartGlyph } from './StoryKit'

/* ══════════════════════════════════════════════════
   CAPÍTULO — "Momentos especiais"
   O fio vermelho serpenteia pela página, trecho a trecho, conforme o scroll.
   Cada momento entra de um jeito: desdobra de lado (3D), vem do desfoque
   até o foco, ou é revelado como uma cortina.
══════════════════════════════════════════════════ */

const ROW_H = 150
const COL_W = 56

function formatDate(str) {
  if (!str) return null
  const d = new Date(str.includes('T') ? str : `${str}T12:00:00`)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

function Moment({ ev, index, total, progress, reduce }) {
  const lo = index / total
  const hi = (index + 1) / total
  const t = (index + 0.5) / total
  const isLeft = index % 2 === 0
  const variant = index % 3
  const dir = isLeft ? -1 : 1
  const s = (isLeft ? 1 : -1) * 64 // sentido da curva do trecho (S contínuo entre trechos)

  const seg      = useTransform(progress, [lo, hi], [0, 1])
  const dotScale = useTransform(progress, [t - 0.04, t, t + 0.03], [0.5, 1.35, 1])
  const dotFill  = useTransform(progress, [t - 0.03, t], [0, 1])
  const ripple   = useTransform(progress, [t - 0.01, t + 0.07], [0.9, 0])
  const rippleSc = useTransform(progress, [t - 0.01, t + 0.07], [1, 2.6])
  const c        = useTransform(progress, [t - 0.13, t], [0, 1])
  const opacity  = useTransform(c, [0, 0.5, 1], [0, 0.8, 1])
  const rotY     = useTransform(c, [0, 1], [reduce ? 0 : -dir * 82, 0])
  const blur     = useTransform(c, [0, 1], [reduce ? 'blur(0px)' : 'blur(9px)', 'blur(0px)'])
  const scale    = useTransform(c, [0, 1], [reduce ? 1 : 0.84, 1])
  const clip     = useTransform(c, [0, 1], [`inset(0% ${isLeft ? 0 : 100}% 0% ${isLeft ? 100 : 0}%)`, 'inset(0% 0% 0% 0%)'])
  const slideX   = useTransform(c, [0, 1], [reduce ? 0 : dir * 26, 0])

  const styleByVariant = [
    { opacity, rotateY: rotY, transformPerspective: 800, transformOrigin: isLeft ? '100% 50%' : '0% 50%' },
    { opacity, filter: blur, scale },
    { opacity, clipPath: clip, x: slideX },
  ][variant]

  return (
    <div className="relative grid items-center" style={{ gridTemplateColumns: `1fr ${COL_W}px 1fr`, height: ROW_H }}>
      {/* trecho do fio */}
      <svg aria-hidden="true" width={COL_W} height={ROW_H} viewBox={`0 0 ${COL_W} ${ROW_H}`} fill="none"
        className="absolute left-1/2 top-0 -translate-x-1/2 overflow-visible">
        <path d={`M28 0 C${28 + s} ${ROW_H * 0.3}, ${28 - s} ${ROW_H * 0.7}, 28 ${ROW_H}`} stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeLinecap="round" />
        <motion.path d={`M28 0 C${28 + s} ${ROW_H * 0.3}, ${28 - s} ${ROW_H * 0.7}, 28 ${ROW_H}`} stroke="var(--tc, #FF4D7A)" strokeWidth="2.5" strokeLinecap="round"
          style={{ pathLength: seg, filter: 'drop-shadow(0 0 5px rgba(var(--tc-rgb,201,24,74),0.85))' }} />
      </svg>

      {/* cartão */}
      <div className={`relative z-10 ${isLeft ? 'col-start-1 pr-2 text-right' : 'col-start-3 pl-2 text-left'} row-start-1`}>
        <motion.div style={styleByVariant} className="relative">
          <span aria-hidden="true" className="block mb-1 font-mono text-[28px] font-black leading-none text-white/[0.12] select-none">
            {String(index + 1).padStart(2, '0')}
          </span>
          {ev.eventDate && (
            <p className="relative font-mono text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--tc, #FF4D7A)' }}>{formatDate(ev.eventDate)}</p>
          )}
          <p className="relative mt-1 font-black text-white text-[15px] leading-snug">{ev.title}</p>
          {ev.description && (
            <p className="relative text-white/60 text-xs mt-1 leading-relaxed" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {ev.description}
            </p>
          )}
        </motion.div>
      </div>

      {/* nó */}
      <div className="col-start-2 row-start-1 flex justify-center relative z-10">
        <motion.div className="relative w-7 h-7 flex items-center justify-center" style={{ scale: dotScale }}>
          <motion.span aria-hidden="true" className="absolute inset-0 rounded-full" style={{ border: '1.5px solid var(--tc, #FF4D7A)', opacity: ripple, scale: rippleSc }} />
          <span className="absolute inset-0 rounded-full" style={{ background: '#0D0208', border: '2px solid var(--tc, #C9184A)' }} />
          <motion.span className="relative" style={{ opacity: dotFill }}>
            <HeartGlyph className="w-4 h-4" fill="var(--tc, #FF4D7A)" />
          </motion.span>
        </motion.div>
      </div>
    </div>
  )
}

export function ThreadTimeline({ events }) {
  const ref = useRef(null)
  const reduce = useSafeReducedMotion()
  const raw = useScrollProgress({ target: ref, offset: ['start 72%', 'end 55%'] })
  const progress = useSpring(raw, { stiffness: 90, damping: 22, restDelta: 0.001 })

  if (!events?.length) return null

  return (
    <section data-chapter="momentos" className="story-section !h-auto min-h-[100svh] py-24 px-4">
      <div className="section-content relative z-10 w-full max-w-md mx-auto">
        <Eyebrow>momentos especiais</Eyebrow>
        <p className="mt-3 mb-10 text-center font-script text-3xl text-white text-balance">costurados no mesmo fio</p>

        <div ref={ref} className="relative">
          {events.map((ev, i) => (
            <Moment key={ev.id || i} ev={ev} index={i} total={events.length} progress={progress} reduce={reduce} />
          ))}
        </div>
      </div>
    </section>
  )
}
