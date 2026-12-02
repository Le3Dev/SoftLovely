import { useEffect, useRef } from 'react'
import { motion, useTransform, useInView, animate, useMotionValue } from 'framer-motion'
import { Earth, Sun, Moon, Hourglass, MessageCircleHeart, CalendarHeart } from 'lucide-react'
import { useScrollProgress } from '../../lib/scrollMotion'
import { countFullMoons, EARTH_ORBIT_KMH } from '../../lib/loveTime'
import { CosmosCanvas } from './fx2-canvas'

/* ══════════════════════════════════════════════════
   CAPÍTULO — "Nosso universo em números"
   Números de verdade (e alguns chutes carinhosos) sobre o tempo
   de vocês, em cartões coloridos flutuando no espaço.
══════════════════════════════════════════════════ */

function fmt(n) {
  if (n >= 1e6) return `${(n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} milhões`
  return Math.round(n).toLocaleString('pt-BR')
}

function CountUp({ to, format = fmt, inView }) {
  const value = useMotionValue(0)
  const text = useTransform(value, v => format(v))
  useEffect(() => {
    if (!inView) return
    const controls = animate(value, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1] })
    return () => controls.stop()
  }, [inView, to, value])
  return <motion.span>{text}</motion.span>
}

function StatCard({ stat, index, progress }) {
  /* cada cartão flutua numa velocidade diferente (profundidade) */
  const depth = [60, -40, 90, -70, 40, -90][index % 6]
  const y = useTransform(progress, [0, 1], [depth, -depth])
  const Icon = stat.icon
  /* o gatilho fica no invólucro (sempre visível, sem clip-path) para o observer disparar de verdade */
  const wrapRef = useRef(null)
  const inView = useInView(wrapRef, { once: true, amount: 0.15 })
  return (
    <motion.div ref={wrapRef} style={{ y }}>
      {/* painel de instrumento: borda fina na cor do astro, número em destaque */}
      <motion.div className="relative h-full p-4 md:p-5 text-left overflow-hidden"
        style={{ border: `1px solid ${stat.accent}59`, borderRadius: 4, background: 'linear-gradient(165deg, rgba(255,255,255,0.08), rgba(255,255,255,0.015) 60%)', backdropFilter: 'blur(2px)' }}
        initial={false}
        animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (index % 3) * 0.09 }}>
        <span aria-hidden="true" className="absolute top-0 left-0 h-px w-10" style={{ background: stat.accent }} />
        <div className="flex items-start justify-between mb-5">
          <span className="font-mono text-[10px] font-bold tracking-[0.18em]" style={{ color: stat.accent }}>Nº {String(index + 1).padStart(2, '0')}</span>
          {/* astro com órbita girando */}
          <span aria-hidden="true" className="relative inline-flex w-10 h-10 items-center justify-center" style={{ color: stat.accent }}>
            <span className="absolute inset-0 rounded-full border border-dashed fx2-spin" style={{ borderColor: `${stat.accent}66`, animationDuration: `${14 + index * 3}s` }}>
              <span className="absolute -top-[3px] left-1/2 -ml-[3px] w-1.5 h-1.5 rounded-full" style={{ background: stat.accent }} />
            </span>
            <Icon size={17} strokeWidth={2} />
          </span>
        </div>
        <p className="font-black text-[26px] md:text-3xl leading-none tabular-nums text-white"><CountUp to={stat.value} format={stat.format} inView={inView} /></p>
        <p className="mt-2 text-[13px] font-medium leading-snug text-white/70">{stat.label}</p>
        {stat.note && <p className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white/45">{stat.note}</p>}
      </motion.div>
    </motion.div>
  )
}

export function LoveUniverse({ start, time }) {
  const ref = useRef(null)
  const progress = useScrollProgress({ target: ref, offset: ['start end', 'end start'] })
  if (!start || !time) return null

  const days = time.totalDays
  const hours = time.totalHours
  const moons = countFullMoons(start)
  const moonLabel = moons === 0 ? 'luas cheias — a primeira ainda está por vir' : moons === 1 ? 'lua cheia vista lado a lado' : 'luas cheias vistas lado a lado'
  const stats = [
    { icon: Earth, value: days, label: days === 1 ? 'volta da Terra em torno de si mesma' : 'voltas da Terra em torno de si mesma', accent: '#7ED9C0' },
    { icon: Sun, value: hours * EARTH_ORBIT_KMH, label: 'km viajados juntos pelo espaço, em volta do Sol', accent: '#FFC96B' },
    { icon: Moon, value: moons, label: moonLabel, accent: '#B3A4FF' },
    { icon: Hourglass, value: hours, label: 'horas desde o primeiro dia', accent: '#8CCBFF' },
    { icon: CalendarHeart, value: Math.floor(days / 7), label: 'fins de semana pra chamar de nossos', accent: '#FFA992' },
    { icon: MessageCircleHeart, value: days * 3, label: '"eu te amo" (no mínimo)', note: 'chute carinhoso', accent: '#FF97C1' },
  ]

  return (
    <section ref={ref} data-chapter="nosso universo" className="story-section !h-auto min-h-[100svh] py-24 px-4">
      <CosmosCanvas progress={progress} />
      <div className="relative z-10 w-full max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#BFB3FF]">nosso universo em números</p>
          <p className="mt-3 font-script text-3xl md:text-4xl text-white text-balance">enquanto vocês se apaixonavam, o universo seguia girando...</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {stats.map((s, i) => <StatCard key={i} stat={s} index={i} progress={progress} />)}
        </div>
      </div>
    </section>
  )
}
