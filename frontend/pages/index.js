import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'
import axios from 'axios'
import { motion, MotionConfig, useTransform, useInView } from 'framer-motion'
import {
  ScrollNav, LoveMarquee, RevealHeading, DealIn, ParallaxWord,
  RedThreadSteps, PlansMeet, FooterSignature, useSafeReducedMotion, useScrollProgress,
} from '../components/LandingScrollFx'
import { RESPECT_REDUCED_MOTION, HEART_PATH } from '../lib/scrollMotion'
import NamesInStars from '../components/landing/NamesInStars'
import { ScrambleText, Magnetic, TiltGlow, CountUp, ClipSection, StarField, Icon } from '../components/landing/Fx'

/* Estilos locais da landing: tokens, tipografia, botões, máscaras e keyframes.
   Tokens: tinta #120A10 · rosa #FF5C7A · ouro #F2D49B · papel #F7EFE6 */
function LandingStyles() {
  return (
    <style jsx global>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400;1,9..144,600&family=DM+Mono:wght@400;500&display=swap');
      .lp-display { font-family: 'Fraunces', Georgia, 'Times New Roman', serif; font-weight: 400; font-optical-sizing: auto; }
      .lp-mono { font-family: 'DM Mono', ui-monospace, 'Courier New', monospace; }
      .lp-mask { display: block; overflow: hidden; padding: 0.04em 0 0.12em; margin-bottom: -0.1em; }
      .lp-rise { display: inline-block; transform: translateY(110%); animation: lpRise 0.95s cubic-bezier(.22,1,.36,1) forwards; }
      @keyframes lpRise { to { transform: translateY(0); } }
      .lp-hero .lp-spot { background: radial-gradient(320px circle at var(--sx, 70%) var(--sy, 40%), rgba(242,212,155,0.10), transparent 70%); }
      .lp-star { position: absolute; border-radius: 9999px; opacity: .15; animation: lpTwinkle 3s ease-in-out infinite; }
      @keyframes lpTwinkle { 0%, 100% { opacity: .12; transform: scale(.8); } 50% { opacity: .9; transform: scale(1.25); } }
      .lp-float { animation: lpFloat 5s ease-in-out infinite; }
      @keyframes lpFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      /* formulário final — tema noturno (sobrescreve as utilitárias claras só dentro dele) */
      .lp-form { background: linear-gradient(160deg, rgba(255,241,243,.08), rgba(255,241,243,.03)); border: 1px solid rgba(242,212,155,.22); color: #FFF1F3; }
      .lp-form input, .lp-form textarea { background: rgba(255,255,255,.06); color: #FFF1F3; border-color: rgba(255,255,255,.22); color-scheme: dark; }
      .lp-form input::placeholder, .lp-form textarea::placeholder { color: rgba(255,241,243,.55); }
      .lp-form input:focus, .lp-form textarea:focus { border-color: #F2D49B; outline: 2px solid rgba(242,212,155,.35); outline-offset: 1px; }
      .lp-form .text-gray-500 { color: rgba(255,241,243,.8); }
      .lp-form .text-gray-400 { color: rgba(255,241,243,.65); }
      .lp-form .text-gray-800 { color: #FFF1F3; }
      .lp-form .text-love-600, .lp-form .text-love-500 { color: #FF9AAE; }
      .lp-form .bg-white { background: #2A1520; border-color: rgba(255,255,255,.18); }
      .lp-form hr, .lp-form .border-gray-100 { border-color: rgba(255,255,255,.12); }
      .lp-form .border-gray-200, .lp-form .border-love-100, .lp-form .border-love-200 { border-color: rgba(255,255,255,.22); }
      .lp-form .bg-love-50 { background: rgba(255,92,122,.14); }
      .lp-form .bg-love-100 { background: rgba(255,92,122,.22); }
      .lp-form .hover\\:bg-love-50:hover { background: rgba(255,92,122,.14); }
      .lp-form .hover\\:border-love-400:hover, .lp-form .hover\\:border-love-200:hover { border-color: #F2D49B; }
      .lp-form .border-love-500 { border-color: #FF5C7A; }
      .lp-form .bg-amber-50 { background: rgba(242,212,155,.12); border-color: rgba(242,212,155,.4); }
      .lp-form .text-amber-600 { color: #F2D49B; }
      .lp-form .bg-green-50 { background: rgba(74,222,128,.12); border-color: rgba(74,222,128,.35); }
      .lp-form .text-green-700 { color: #86EFAC; }
      .lp-form .bg-red-50 { background: rgba(248,113,113,.14); border-color: rgba(248,113,113,.4); }
      .lp-form .text-red-600 { color: #FCA5A5; }
      .lp-form button:focus-visible, .lp-form label:focus-within { outline-color: #F2D49B; }
      /* corações 3D ficam longe do bloco de texto: esmaecem à esquerda no desktop e ficam mais discretos no mobile */
      .lp-hearts { opacity: .5; }
      @media (min-width: 1024px) { .lp-hearts { opacity: 1; -webkit-mask-image: linear-gradient(to right, transparent 0%, transparent 38%, #000 62%); mask-image: linear-gradient(to right, transparent 0%, transparent 38%, #000 62%); } }
      .lp-btn, .lp-btn-outline, .lp-btn-ghost {
        display: inline-flex; align-items: center; gap: .6rem; min-height: 48px; padding: 0 1.8rem; border-radius: 9999px;
        font-weight: 700; font-size: .95rem; letter-spacing: .01em; cursor: pointer;
        transition: background-color .25s cubic-bezier(.22,1,.36,1), color .25s, border-color .25s, box-shadow .25s, transform .25s;
      }
      .lp-btn { background: #F2D49B; color: #2A1520; box-shadow: 0 10px 30px -10px rgba(242,212,155,.55); justify-content: center; }
      .lp-btn:hover { background: #FFE6B8; box-shadow: 0 14px 38px -8px rgba(255,92,122,.55); }
      .lp-btn:active, .lp-btn-outline:active { transform: scale(.97); }
      .lp-btn-outline { border: 1.5px solid #2A1520; color: #2A1520; justify-content: center; }
      .lp-btn-outline:hover { background: #2A1520; color: #F7EFE6; }
      .lp-btn-ghost { border: 1px solid rgba(255,255,255,.3); color: #FFF1F3; }
      .lp-btn-ghost:hover { background: #FFF1F3; color: #2A1520; }
      .lp-btn:focus-visible, .lp-btn-outline:focus-visible, .lp-btn-ghost:focus-visible, .lp-link:focus-visible {
        outline: 2px solid #FF5C7A; outline-offset: 3px;
      }
      .lp-link { position: relative; }
      .lp-link::after { content: ''; position: absolute; left: 0; right: 0; bottom: 8px; height: 1px; background: currentColor; transform: scaleX(.3); transform-origin: left; transition: transform .3s cubic-bezier(.22,1,.36,1); }
      .lp-link:hover::after { transform: scaleX(1); }
      /* a preferência "reduzir movimento" segue a flag RESPECT_REDUCED_MOTION (lib/scrollMotion) */
      ${RESPECT_REDUCED_MOTION ? '@media (prefers-reduced-motion: reduce) { .lp-star, .lp-float { animation: none; } .lp-rise { animation-duration: .01s; } }' : ''}
    `}</style>
  )
}

const HeroHearts3D = dynamic(() => import('../components/landing/HeroHearts3D'), { ssr: false, loading: () => null })

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

/* ── Spotify helpers ───────────────────────────────── */
function extractSpotifyId(url) {
  if (!url) return null
  const m = url.match(/(?:open\.spotify\.com\/track\/|spotify:track:)([A-Za-z0-9]+)/)
  return m ? m[1] : null
}

/* ── Dados da pagina ───────────────────────────────── */
const FEATURES = [
  { icon: 'clock', title: 'Contador em tempo real',   desc: 'Anos, meses, dias, horas, minutos e segundos — correndo ao vivo, do primeiro beijo até hoje.' },
  { icon: 'photo', title: 'Fotos de vocês',            desc: 'Os retratos que mais dizem sobre vocês, em uma galeria que se move devagar.' },
  { icon: 'note',  title: 'A música de vocês',         desc: 'Cole o link do Spotify e o player completo aparece na página.' },
  { icon: 'film',  title: 'Página que vira filme',     desc: 'Rolou, mudou a cena. Feita para ser vista no celular, em tela cheia.' },
  { icon: 'share', title: 'Direto nos Stories',        desc: 'Um toque e a surpresa vai para os Stories do Instagram.' },
]

const STEPS = [
  { num: '01', title: 'Escolha o plano',       desc: 'Básico ou Premium — cada um com o que vocês precisam.' },
  { num: '02', title: 'Preencha os dados',      desc: 'Nome, data, foto, música do Spotify e (Premium) a história de vocês.' },
  { num: '03', title: 'Surpreenda seu amor',    desc: 'Finalize o pagamento e receba o link e o QR Code da surpresa.' },
]

/* contador do mockup do celular: tempo corrido ao vivo desde uma data fixa */
function useTicker() {
  const [now, setNow] = useState(null)
  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

const COLORS = [
  { name: 'Rosa',    value: '#C9184A' },
  { name: 'Vermelho',value: '#dc2626' },
  { name: 'Roxo',    value: '#7c3aed' },
  { name: 'Azul',    value: '#0284c7' },
  { name: 'Verde',   value: '#059669' },
  { name: 'Laranja', value: '#ea580c' },
]

/* ── Busca de música no Spotify ────────────────────── */
function SpotifyField({ value, onChange }) {
  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [open,    setOpen]    = useState(false)
  const [selected, setSelected] = useState(null)
  const timerRef = useRef(null)
  const wrapRef  = useRef(null)

  /* fecha dropdown ao clicar fora */
  useEffect(() => {
    function handler(e) { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  /* busca com debounce de 400ms */
  function handleInput(e) {
    const v = e.target.value
    setQuery(v)
    setOpen(true)
    clearTimeout(timerRef.current)
    if (v.trim().length < 2) { setResults([]); return }
    setLoading(true)
    timerRef.current = setTimeout(async () => {
      try {
        const res  = await fetch(`/api/spotify-search?q=${encodeURIComponent(v)}`)
        const data = await res.json()
        setResults(data.tracks || [])
      } catch { setResults([]) }
      finally  { setLoading(false) }
    }, 400)
  }

  function pick(track) {
    setSelected(track)
    setQuery(track.name)
    setOpen(false)
    onChange(track.trackUrl)
  }

  function clear() {
    setSelected(null)
    setQuery('')
    setResults([])
    onChange('')
  }

  return (
    <div ref={wrapRef}>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
        Nossa Música
        <span className="normal-case font-normal text-gray-400 ml-1"></span>
      </label>

      {/* Input de busca */}
      <div className="relative">
        {/* Logo Spotify */}
        <span className="absolute left-3 top-1/2 -translate-y-1/2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#1DB954">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
          </svg>
        </span>

        <input
          type="text"
          value={query}
          onChange={handleInput}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Digite o nome da música ou artista..."
          className="w-full border-2 border-love-100 rounded-xl pl-10 pr-10 py-3 text-sm focus:border-love-400 focus:outline-none transition font-medium"
        />

        {/* Limpar seleção */}
        {(query || selected) && (
          <button type="button" onClick={clear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition text-lg leading-none">
            ×
          </button>
        )}

        {/* Loading spinner */}
        {loading && (
          <div className="absolute right-8 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-love-300 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {/* Dropdown de resultados */}
      {open && results.length > 0 && (
        <div className="mt-1 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden z-50 relative">
          {results.map(track => (
            <button
              key={track.id}
              type="button"
              onClick={() => pick(track)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-love-50 transition text-left"
            >
              {track.albumArt
                ? <img src={track.albumArt} alt={track.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                : <div className="w-10 h-10 rounded-lg bg-love-100 flex items-center justify-center flex-shrink-0 text-lg">🎵</div>
              }
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-800 truncate">{track.name}</p>
                <p className="text-xs text-gray-400 truncate">{track.artist}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Música selecionada */}
      {selected && (
        <div className="mt-3 flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-4 py-3">
          {selected.albumArt && (
            <img src={selected.albumArt} alt={selected.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-gray-800 truncate">{selected.name}</p>
            <p className="text-xs text-gray-500 truncate">{selected.artist}</p>
          </div>
          <span className="text-green-600 font-bold text-xs flex-shrink-0">✅ selecionada</span>
        </div>
      )}

      {!selected && !query && (
        <p className="text-gray-400 text-xs mt-1.5">
          Busque pelo nome da música ou artista
        </p>
      )}
    </div>
  )
}

/* ── Hero: céu-noite editorial. Texto à esquerda (máscara + scramble),
   celular que vira com o cursor à direita. Entrada inicial é CSS. ── */
const heroItem = i => ({ animationDelay: `${0.1 + i * 0.12}s` })
const SINCE = new Date(2022, 1, 14).getTime()

function PhoneMock() {
  const now = useTicker()
  const d = now ? Math.max(0, now - SINCE) : 3 * 365.25 * 864e5
  const years = Math.floor(d / (365.25 * 864e5))
  const days = Math.floor((d % (365.25 * 864e5)) / 864e5)
  const hours = Math.floor((d % 864e5) / 36e5)
  const secs = Math.floor((d % 6e4) / 1e3)
  return (
    <TiltGlow className="rounded-[2rem]" glow="rgba(242,212,155,0.22)" max={12}>
      <div className="lp-float">
        <div className="rounded-[2rem] p-[1px]" style={{ background: 'linear-gradient(160deg, rgba(242,212,155,0.7), rgba(255,92,122,0.25) 45%, rgba(255,255,255,0.08))' }}>
          <div className="relative rounded-[calc(2rem-1px)] overflow-hidden px-6 pt-7 pb-6 text-center"
            style={{ background: 'linear-gradient(170deg, #26121D 0%, #170A12 100%)' }}>
            <StarField />
            <p className="relative lp-mono text-[10px] uppercase tracking-[0.25em] text-[#F2D49B] mb-5">softlovely.app / ana-e-pedro</p>
            <div className="relative flex justify-center items-center gap-3 mb-4">
              <span className="w-12 h-12 rounded-full border border-white/25 flex items-center justify-center lp-display text-xl text-white">A</span>
              <svg viewBox="0 0 24 24" className="w-7 h-7 animate-heartbeat" aria-hidden="true"><path d={HEART_PATH} fill="#FF5C7A" /></svg>
              <span className="w-12 h-12 rounded-full border border-white/25 flex items-center justify-center lp-display text-xl text-white">P</span>
            </div>
            <p className="relative lp-display text-3xl text-[#FFF1F3] italic">Ana &amp; Pedro</p>
            <p className="relative lp-mono text-[10px] uppercase tracking-[0.18em] text-white/60 mt-1 mb-5">juntos desde 14.02.2022</p>
            <div className="relative grid grid-cols-4 gap-1.5">
              {[[years, 'anos'], [days, 'dias'], [hours, 'horas'], [secs, 'seg']].map(([n, l]) => (
                <div key={l} className="border border-white/15 rounded-lg py-2">
                  <div className="lp-display text-2xl text-white tabular-nums leading-none">{String(n).padStart(2, '0')}</div>
                  <div className="lp-mono text-[9px] uppercase tracking-widest text-white/60 mt-1">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </TiltGlow>
  )
}

function LandingHero({ onCta }) {
  const ref = useRef(null)
  const reduce = useSafeReducedMotion()
  const scrollYProgress = useScrollProgress({ target: ref, offset: ['start start', 'end start'] })
  const textY       = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120])
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const phoneRotate = useTransform(scrollYProgress, [0, 0.55], [reduce ? 0 : 20, 0])
  const phoneScale  = useTransform(scrollYProgress, [0, 0.55], [reduce ? 1 : 0.94, reduce ? 1 : 1.04])
  const phoneY      = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80])
  const glowScale   = useTransform(scrollYProgress, [0, 1], [1, 1.8])
  const onScreen    = useInView(ref)
  const burstRef    = useRef(null)
  const rafRef      = useRef(0)

  /* toque em qualquer lugar do hero (menos botões) solta corações 3D */
  const burst = e => {
    if (e.target.closest('button, a, input')) return
    const r = ref.current.getBoundingClientRect()
    burstRef.current?.(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
  }
  /* holofote que segue o cursor (1 atualização por frame) */
  const spot = e => {
    if (e.pointerType !== 'mouse' || rafRef.current) return
    const { clientX, clientY } = e
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      ref.current.style.setProperty('--sx', `${clientX - r.left}px`)
      ref.current.style.setProperty('--sy', `${clientY - r.top}px`)
    })
  }

  return (
    <section ref={ref} onPointerDown={burst} onPointerMove={spot} className="lp-hero relative overflow-hidden pt-28 pb-24 px-5 md:px-8"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 78% 30%, #3A0F26 0%, #1B0B14 55%, #120A10 100%)' }}>
      <StarField />
      <HeroHearts3D progress={scrollYProgress} burstRef={burstRef} running={onScreen} />
      <motion.div aria-hidden="true" className="absolute inset-0 pointer-events-none"
        style={{ scale: glowScale, background: 'radial-gradient(ellipse 50% 45% at 70% 55%, rgba(255,92,122,0.16) 0%, transparent 70%)' }} />
      <div aria-hidden="true" className="lp-spot absolute inset-0 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-[1.25fr_1fr] gap-14 lg:gap-8 items-center min-h-[78svh]">
        <motion.div style={{ y: textY, opacity: textOpacity }}>
          <p className="animate-fadeInUp lp-mono text-[11px] md:text-xs uppercase tracking-[0.22em] text-[#F2D49B] mb-7 flex items-center gap-3" style={heroItem(0)}>
            <span className="inline-block w-10 h-px bg-[#F2D49B]" />
            Nº 001 — presente digital para dois
          </p>
          <h1 className="lp-display text-[3.4rem] sm:text-7xl lg:text-[6.6rem] leading-[0.95] tracking-[-0.03em] text-[#FFF1F3] mb-8" aria-label="Surpreenda quem você ama">
            <span className="lp-mask" aria-hidden="true"><span className="lp-rise" style={{ animationDelay: '0.1s' }}><ScrambleText text="Surpreenda" delay={150} /></span></span>
            <span className="lp-mask" aria-hidden="true"><span className="lp-rise" style={{ animationDelay: '0.25s' }}><ScrambleText text="quem você" delay={450} /></span></span>
            <span className="lp-mask" aria-hidden="true"><span className="lp-rise italic text-[#FF5C7A]" style={{ animationDelay: '0.4s' }}><ScrambleText text="ama." delay={800} duration={900} /></span></span>
          </h1>
          <p className="animate-fadeInUp text-white/75 text-lg max-w-md leading-relaxed mb-10" style={heroItem(3)}>
            Uma página privada com contador ao vivo, fotos, a música de vocês e a história inteira — pronta para mandar nos Stories.
          </p>
          <div className="animate-fadeInUp flex flex-wrap items-center gap-x-8 gap-y-5" style={heroItem(4)}>
            <Magnetic>
              <button onClick={onCta} className="lp-btn group">
                Criar nossa página
                <svg viewBox="0 0 24 24" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </Magnetic>
            <a href="#planos" className="lp-link lp-mono text-xs uppercase tracking-[0.18em] text-white/80 min-h-[44px] inline-flex items-center">ver planos</a>
          </div>
          <dl className="animate-fadeInUp mt-12 pt-5 border-t border-white/15 grid grid-cols-3 max-w-md gap-4" style={heroItem(5)}>
            {[[<CountUp key="a" to={2} />, 'minutos para criar'], [<CountUp key="b" to={10} />, 'fotos no Premium'], [<CountUp key="c" to={1} />, 'QR Code só de vocês']].map(([n, l], i) => (
              <div key={i}>
                <dt className="lp-display text-4xl text-[#FFF1F3] leading-none">{n}</dt>
                <dd className="lp-mono text-[10px] uppercase tracking-[0.14em] text-white/85 mt-2 leading-snug">{l}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div className="relative max-w-[18rem] w-full mx-auto lg:ml-auto lg:mr-6"
          style={{ rotateX: phoneRotate, scale: phoneScale, y: phoneY, transformPerspective: 1000 }}>
          <div className="animate-fadeInScale" style={heroItem(5)}>
            <PhoneMock />
          </div>
          <p className="mt-8 text-center lp-mono text-[10px] uppercase tracking-[0.2em] text-white/75 select-none flex items-center justify-center gap-2">
            <svg viewBox="0 0 24 24" className="w-3 h-3" aria-hidden="true"><path d={HEART_PATH} fill="#FF5C7A" /></svg>
            toque no céu para soltar corações
          </p>
        </motion.div>
      </div>
    </section>
  )
}

/* ── Pagina principal ──────────────────────────────── */
export default function Home() {
  const router = useRouter()

  const [isPremium, setIsPremium] = useState(false)
  const [starNames, setStarNames] = useState('')
  const [form, setForm] = useState({
    coupleNames: '', anniversaryDate: '', themeColor: '#C9184A',
    musicUrl: '', photos: [],
    loveMessage: '',
    timelineEvents: [],
    coverPhoto: null,
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))
  const handleChange = e => set(e.target.name, e.target.value)

  const maxPhotos = isPremium ? 10 : 3

  const addPhotos = e => {
    const files = Array.from(e.target.files)
    const available = maxPhotos - form.photos.length
    if (available <= 0) return
    set('photos', [...form.photos, ...files.slice(0, available)])
    e.target.value = ''
  }
  const removePhoto = i => set('photos', form.photos.filter((_, j) => j !== i))

  const addTimelineEvent = () => {
    if (form.timelineEvents.length >= 5) return
    set('timelineEvents', [...form.timelineEvents, { date: '', title: '', description: '' }])
  }
  const removeTimelineEvent = i => set('timelineEvents', form.timelineEvents.filter((_, j) => j !== i))
  const updateTimelineEvent = (i, field, value) => {
    const updated = form.timelineEvents.map((ev, j) => j === i ? { ...ev, [field]: value } : ev)
    set('timelineEvents', updated)
  }

  /* ao mudar para Basico, descarta campos premium */
  const selectPlan = (premium) => {
    /* bloqueia troca se o formulário já foi preenchido */
    if (form.coupleNames || form.anniversaryDate || form.musicUrl ||
        form.photos.length > 0 || form.loveMessage || form.timelineEvents.length > 0 ||
        form.coverPhoto) return
    setIsPremium(premium)
    if (!premium) {
      if (form.photos.length > 3) set('photos', form.photos.slice(0, 3))

      set('loveMessage', '')
      set('timelineEvents', [])
      set('coverPhoto', null)
    }
  }

  const previewDate = form.anniversaryDate
    ? new Date(form.anniversaryDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const slug = form.coupleNames.toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

      const { data } = await axios.post(`${API_BASE}/api/couples`, {
        slug,
        anniversaryDate: form.anniversaryDate,
        themeColor: form.themeColor,
        musicUrl: form.musicUrl || null,
      })
      const id = data.id

      /* cria parceiros (nomes) para exibir na pagina do casal */
      const partnerNames = form.coupleNames
        .split(/\s+(?:e|&|\+|and)\s+/i)
        .map(n => n.trim()).filter(Boolean).slice(0, 2)
      for (const name of partnerNames) {
        try { await axios.post(`${API_BASE}/api/partners`, { coupleId: id, name }) } catch {}
      }

      /* faz upload e CRIA um Event no banco para cada foto */
      if (form.photos.length) {
        try {
          const fd = new FormData()
          form.photos.forEach(p => fd.append('files', p))
          const { data: uploadData } = await axios.post(`${API_BASE}/api/events/${id}/upload-photos`, fd)
          /* uploadData.paths = ["/uploads/coupleId/arquivo.jpg", ...] */
          if (uploadData?.paths?.length) {
            for (const path of uploadData.paths) {
              try {
                await axios.post(`${API_BASE}/api/events`, {
                  coupleId: id,
                  title: 'Foto do casal',
                  imageUrl: path,
                  eventDate: form.anniversaryDate || new Date().toISOString().split('T')[0],
                  category: 'photo',
                })
              } catch {}
            }
          }
        } catch {}
      }


      /* cria carta de amor (apenas Premium) */
      if (isPremium && form.loveMessage) {
        try {
          await axios.post(`${API_BASE}/api/events`, {
            coupleId: id, title: 'Carta de Amor',
            description: form.loveMessage,
            eventDate: form.anniversaryDate || new Date().toISOString().split('T')[0],
            category: 'love_letter',
          })
        } catch {}
      }

      /* cria eventos de timeline (apenas Premium) */
      if (isPremium && form.timelineEvents.length > 0) {
        for (const [i, ev] of form.timelineEvents.entries()) {
          if (!ev.title) continue
          try {
            await axios.post(`${API_BASE}/api/events`, {
              coupleId: id, title: ev.title,
              description: ev.description || '',
              eventDate: ev.date || form.anniversaryDate || new Date().toISOString().split('T')[0],
              category: 'timeline',
              positionIndex: i,
            })
          } catch {}
        }
      }

      /* cria foto de capa (apenas Premium) */
      if (isPremium && form.coverPhoto) {
        try {
          const fd = new FormData()
          fd.append('files', form.coverPhoto)
          const { data: up } = await axios.post(`${API_BASE}/api/events/${id}/upload-photos`, fd)
          if (up?.paths?.[0]) {
            await axios.post(`${API_BASE}/api/events`, {
              coupleId: id, title: 'Foto de Capa',
              imageUrl: up.paths[0],
              eventDate: form.anniversaryDate || new Date().toISOString().split('T')[0],
              category: 'cover_photo',
            })
          }
        } catch {}
      }

      setMessage('✅ Dados salvos! Redirecionando...')
      setTimeout(() => router.push(`/payment?coupleId=${id}&isPremium=${isPremium}`), 1400)
    } catch (err) {
      const m = err.response?.data?.message
        || (err.response?.status === 409 ? 'Esse nome ja existe. Tente outro.'
          : !err.response ? 'Sem conexao com o servidor.'
          : 'Algo deu errado. Tente novamente.')
      setMessage(`❌ ${m}`)
    } finally {
      setLoading(false)
    }
  }

  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  /* true assim que qualquer campo é preenchido — trava a seleção de plano */
  const formStarted = !!(
    form.coupleNames || form.anniversaryDate || form.musicUrl ||
    form.photos.length > 0 || form.loveMessage || form.timelineEvents.length > 0 ||
    form.coverPhoto
  )

  const scrollAndSelectPlan = (premium) => {
    selectPlan(premium)
    /* nomes digitados na seção das estrelas já chegam preenchidos */
    if (starNames && !form.coupleNames) set('coupleNames', starNames)
    scrollTo('criar')
  }

  const handleStarNames = names => {
    setStarNames(names)
    scrollTo('planos')
  }

  return (
    <MotionConfig reducedMotion={RESPECT_REDUCED_MOTION ? 'user' : 'never'}>
    <div className="lp min-h-screen font-sans overflow-x-clip bg-[#120A10]">
      <LandingStyles />

      {/* NAVBAR — coração do logo enche conforme o scroll */}
      <ScrollNav onCta={() => scrollTo('criar')} />

      {/* HERO */}
      <LandingHero onCta={() => scrollTo('criar')} />

      {/* Fitas cruzadas entre o hero e as funcionalidades (aceleram com o scroll) */}
      <LoveMarquee />

      {/* FEATURES — papel creme; a seção "abre" com clip-path ao entrar */}
      <ClipSection className="relative overflow-hidden pt-32 pb-28 px-5 md:px-8 bg-[#F7EFE6]">
        <ParallaxWord className="text-[11rem] md:text-[22rem] text-[#C9184A]/10">amor</ParallaxWord>
        <div className="relative z-10 max-w-6xl mx-auto">
          <RevealHeading align="left" eyebrow="O que vem na página" title="Tudo que o amor merece" className="mb-14 max-w-2xl" />
          <div className="grid md:grid-cols-6 gap-4 md:gap-5">
            {FEATURES.map(({ icon, title, desc }, i) => (
              <DealIn key={title} index={i} className={`${i < 2 ? 'md:col-span-3' : 'md:col-span-2'}`}>
                <TiltGlow className="h-full rounded-3xl">
                  <div className="h-full bg-[#FFFBF6] rounded-3xl p-7 border border-[#2A1520]/15 hover:border-[#C9184A]/60 transition-colors duration-300">
                    <div className="flex items-start justify-between mb-10">
                      <span className="w-12 h-12 rounded-full border border-[#2A1520]/25 flex items-center justify-center text-[#C9184A]"><Icon name={icon} /></span>
                      <span className="lp-mono text-xs text-[#5B4651]">{String(i + 1).padStart(2, '0')}/05</span>
                    </div>
                    <h3 className="lp-display text-2xl text-[#2A1520] mb-2">{title}</h3>
                    <p className="text-[#5B4651] text-sm leading-relaxed">{desc}</p>
                  </div>
                </TiltGlow>
              </DealIn>
            ))}
          </div>
        </div>
      </ClipSection>

      {/* COMO FUNCIONA — "fio vermelho do destino" liga os passos */}
      <section className="relative overflow-hidden py-28 px-5 md:px-8 bg-[#120A10]">
        <StarField />
        <div className="relative max-w-4xl mx-auto">
          <RevealHeading dark eyebrow="Como funciona" title="Três passos, dois minutos" />
          <RedThreadSteps steps={STEPS} />
        </div>
      </section>

      {/* ESTRELAS — o visitante escreve os nomes do casal no céu (3D) */}
      <NamesInStars onUseNames={handleStarNames} />

      {/* PLANOS — os cards se encontram no meio */}
      <section id="planos" className="relative py-28 px-5 md:px-8 bg-[#F7EFE6]">
        <div className="max-w-3xl mx-auto">
          <RevealHeading eyebrow="Planos" title="Escolha o de vocês" subtitle="Pagamento único. Sem mensalidade, sem surpresa na fatura." />
          <PlansMeet
            left={
            <TiltGlow className="h-full rounded-3xl">
            <div className="h-full bg-[#FFFBF6] rounded-3xl p-8 border border-[#2A1520]/25">
              <p className="lp-mono text-[11px] uppercase tracking-[0.2em] text-[#5B4651] mb-3">Básico</p>
              <div className="flex items-end gap-1 mb-1 text-[#2A1520]">
                <span className="lp-display text-6xl leading-none">R$<CountUp to={14} /></span>
                <span className="lp-display text-3xl mb-0.5">,90</span>
              </div>
              <p className="text-[#5B4651] text-xs mb-7">pagamento único</p>
              <ul className="space-y-3 text-sm text-[#2A1520] mb-8">
                {['Página animada personalizada','Contador em tempo real','Até 3 fotos do casal','Música do Spotify','QR Code exclusivo','Validade de 30 dias'].map(f => (
                  <li key={f} className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full border border-[#C9184A]/60 text-[#C9184A] flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => scrollAndSelectPlan(false)} className="lp-btn-outline w-full">
                Começar agora
              </button>
            </div>
            </TiltGlow>
            }
            right={
            <TiltGlow className="h-full rounded-3xl" glow="rgba(242,212,155,0.2)">
            <div className="relative h-full rounded-3xl p-8 overflow-hidden border border-[#F2D49B]/60 shadow-2xl shadow-[#120A10]/40"
              style={{ background: 'linear-gradient(160deg, #26121D 0%, #120A10 100%)' }}>
              <StarField />
              <span className="absolute top-5 right-5 lp-mono text-[10px] uppercase tracking-[0.18em] text-[#2A1520] bg-[#F2D49B] px-3 py-1.5 rounded-full">Mais escolhido</span>
              <p className="relative lp-mono text-[11px] uppercase tracking-[0.2em] text-[#F2D49B] mb-3">Premium</p>
              <div className="relative flex items-end gap-1 mb-1 text-[#FFF1F3]">
                <span className="lp-display text-6xl leading-none">R$<CountUp to={19} /></span>
                <span className="lp-display text-3xl mb-0.5">,90</span>
              </div>
              <p className="relative text-white/65 text-xs mb-7">pagamento único · para sempre</p>
              <ul className="relative space-y-3 text-sm text-white/85 mb-8">
                {['Tudo do Básico','Até 10 fotos do casal','Carta de amor personalizada','Timeline de momentos especiais','Cor do tema personalizada','Página sem prazo de validade'].map(f => (
                  <li key={f} className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full border border-[#F2D49B]/70 text-[#F2D49B] flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => scrollAndSelectPlan(true)} className="lp-btn relative w-full justify-center">
                Quero o Premium
              </button>
            </div>
            </TiltGlow>
            }
          />
        </div>
      </section>

      {/* FORMULARIO */}
      <ClipSection id="criar" className="relative overflow-hidden pt-28 pb-24 px-4"
        style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, #4A1230 0%, #1B0B14 60%, #120A10 100%)' }}>
        <StarField />
        <div className="relative max-w-xl mx-auto">
          <div className="text-center mb-10">
            <motion.div className="inline-block mb-5"
              initial={{ scale: 0, rotate: -25 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 220, damping: 10 }}>
              <svg viewBox="0 0 24 24" className="w-12 h-12 animate-heartbeat" aria-hidden="true"><path d={HEART_PATH} fill="#FF5C7A" /></svg>
            </motion.div>
            <RevealHeading dark className="" eyebrow="Último passo" title="Crie a página de vocês" subtitle="Preencha e surpreenda quem você ama" />
          </div>

          <motion.form onSubmit={handleSubmit} className="lp-form rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5"
            initial={{ opacity: 0, y: 80, rotateX: 14 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: 'spring', stiffness: 70, damping: 16 }}
            style={{ transformPerspective: 1200 }}>

            {/* ── SELECAO DE PLANO ── */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">1. Escolha seu plano</p>

              {formStarted ? (
                /* Plano travado — formulário já foi preenchido */
                <div className={`relative p-4 rounded-2xl border-2 ${isPremium ? 'border-love-500' : 'border-love-500 bg-love-50'}`}
                  style={isPremium ? { background: 'linear-gradient(135deg, #4A0020, #C9184A)' } : {}}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`font-black text-xl leading-none ${isPremium ? 'text-white' : 'text-love-600'}`}>
                        {isPremium ? 'R$19' : 'R$14'}<span className="text-base">,90</span>
                      </p>
                      <p className={`text-xs font-bold mt-1 ${isPremium ? 'text-white/90' : 'text-gray-500'}`}>
                        {isPremium ? 'Premium' : 'Básico'}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${isPremium ? 'bg-white/20 text-white' : 'bg-love-100 text-love-600'}`}>
                      <span>✓</span> Plano confirmado
                    </div>
                  </div>
                  <p className={`text-xs mt-2 ${isPremium ? 'text-white/85' : 'text-gray-400'}`}>
                    Para trocar de plano, recarregue a página e comece novamente.
                  </p>
                </div>
              ) : (
                /* Plano livre — ainda pode trocar */
                <div className="grid grid-cols-2 gap-3">
                  {/* Basico */}
                  <button type="button" onClick={() => selectPlan(false)}
                    className={`relative text-left p-4 rounded-2xl border-2 transition-all duration-200 ${
                      !isPremium ? 'border-love-500 bg-love-50 shadow-md' : 'border-gray-200 hover:border-love-200'
                    }`}>
                    {!isPremium && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-love-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✓</span>
                      </div>
                    )}
                    <p className="font-black text-love-600 text-xl leading-none">R$14<span className="text-base">,90</span></p>
                    <p className="text-xs font-bold text-gray-500 mt-1">Básico</p>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">Até 3 fotos · Música<br />QR Code · 30 dias</p>
                  </button>

                  {/* Premium */}
                  <button type="button" onClick={() => selectPlan(true)}
                    className={`relative text-left p-4 rounded-2xl border-2 transition-all duration-200 ${
                      isPremium ? 'border-love-500 shadow-md' : 'border-gray-200 hover:border-love-200'
                    }`}
                    style={isPremium ? { background: 'linear-gradient(135deg, #4A0020, #C9184A)' } : {}}>
                    <div className="lp-mono absolute -top-2.5 left-3 rounded-full px-2 py-0.5 bg-[#F2D49B] text-[#2A1520]"
                      style={{ fontSize: '10px', fontWeight: 500, letterSpacing: '0.08em' }}>
                      POPULAR
                    </div>
                    {isPremium && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white/30 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">✓</span>
                      </div>
                    )}
                    <p className={`font-black text-xl leading-none ${isPremium ? 'text-white' : 'text-love-600'}`}>
                      R$19<span className="text-base">,90</span>
                    </p>
                    <p className={`text-xs font-bold mt-1 ${isPremium ? 'text-white/90' : 'text-gray-500'}`}>Premium</p>
                    <p className={`text-xs mt-2 leading-relaxed ${isPremium ? 'text-white/90' : 'text-gray-400'}`}>
                      10 fotos · Carta de amor<br />Timeline · Para sempre
                    </p>
                  </button>
                </div>
              )}

              {!formStarted && (
                <p className="text-center text-xs mt-3 font-semibold text-love-500">
                  {isPremium ? 'Plano Premium selecionado' : 'Plano Básico selecionado'}
                </p>
              )}
            </div>

            <hr className="border-gray-100" />

            {/* ── DADOS ── */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Nomes do casal</label>
              <input type="text" name="coupleNames" value={form.coupleNames} onChange={handleChange}
                placeholder="Ex: Ana e Pedro" required
                className="w-full border-2 border-love-100 rounded-xl px-4 py-3 text-sm focus:border-love-400 focus:outline-none transition font-medium" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Data de início do relacionamento</label>
              <input type="date" name="anniversaryDate" value={form.anniversaryDate} onChange={handleChange} required
                className="w-full border-2 border-love-100 rounded-xl px-4 py-3 text-sm focus:border-love-400 focus:outline-none transition font-medium" />
              {previewDate && <p className="text-love-500 text-xs mt-1.5 font-semibold">❤️ Juntos desde {previewDate}</p>}
            </div>

            {/* Campos exclusivos Premium */}
            {isPremium && (
              <>
                {/* Foto de capa */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Foto de capa <span className="normal-case font-normal text-gray-400">(aparece em tela cheia na abertura com efeito parallax)</span>
                  </label>
                  {form.coverPhoto ? (
                    <div className="relative group">
                      <img src={URL.createObjectURL(form.coverPhoto)} alt="capa"
                        className="w-full h-32 object-cover rounded-xl" />
                      <button type="button" onClick={() => set('coverPhoto', null)}
                        className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full text-sm font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition">✕</button>
                    </div>
                  ) : (
                    <>
                      <label htmlFor="cover-photo"
                        className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-love-200 rounded-xl p-4 cursor-pointer hover:border-love-400 hover:bg-love-50 transition">
                        <span className="text-2xl">🌅</span>
                        <span className="text-sm text-gray-500 font-medium">Clique para adicionar a foto de capa</span>
                      </label>
                      <input id="cover-photo" type="file" accept="image/*" className="hidden"
                        onChange={e => { if (e.target.files[0]) set('coverPhoto', e.target.files[0]); e.target.value = '' }} />
                    </>
                  )}
                </div>

                <hr className="border-gray-100" />

                {/* Cor do tema */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Cor do tema <span className="normal-case font-normal text-gray-400">(personaliza as cores da página)</span>
                  </label>
                  <div className="flex gap-3 flex-wrap">
                    {COLORS.map(c => (
                      <button key={c.value} type="button" title={c.name}
                        onClick={() => set('themeColor', c.value)}
                        className="w-9 h-9 rounded-full transition-all duration-200"
                        style={{
                          background: c.value,
                          boxShadow: form.themeColor === c.value ? `0 0 0 3px #1B0B14, 0 0 0 5px ${c.value}` : 'none',
                          transform: form.themeColor === c.value ? 'scale(1.15)' : 'scale(1)',
                        }} />
                    ))}
                  </div>
                </div>

                <hr className="border-gray-100" />

                {/* Carta de amor */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Carta de amor <span className="normal-case font-normal text-gray-400">(mensagem direta para seu parceiro — aparece na página)</span>
                  </label>
                  <textarea value={form.loveMessage} onChange={e => set('loveMessage', e.target.value)}
                    placeholder="Meu amor, quando estou com você eu sinto que o mundo para... escreva o que o seu coração mandar ❤️"
                    rows={5} className="w-full border-2 border-love-100 rounded-xl px-4 py-3 text-sm focus:border-love-400 focus:outline-none transition resize-none font-medium" />
                </div>

                {/* Timeline de momentos */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Momentos especiais <span className="normal-case font-normal text-gray-400">(até 5 — aparecem como timeline na página)</span>
                  </label>
                  <div className="space-y-3">
                    {form.timelineEvents.map((ev, i) => (
                      <div key={i} className="border-2 border-love-100 rounded-xl p-4 space-y-2 relative">
                        <button type="button" onClick={() => removeTimelineEvent(i)}
                          className="absolute top-2 right-2 w-6 h-6 bg-red-100 text-red-500 rounded-full text-xs font-bold flex items-center justify-center hover:bg-red-200 transition">✕</button>
                        <input type="date" value={ev.date} onChange={e => updateTimelineEvent(i, 'date', e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-love-400 focus:outline-none" />
                        <input type="text" placeholder="Ex: Primeiro beijo, Nossa primeira viagem..." value={ev.title}
                          onChange={e => updateTimelineEvent(i, 'title', e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-love-400 focus:outline-none" />
                        <textarea placeholder="Descrição (opcional)..." value={ev.description} rows={2}
                          onChange={e => updateTimelineEvent(i, 'description', e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-love-400 focus:outline-none resize-none" />
                      </div>
                    ))}
                  </div>
                  {form.timelineEvents.length < 5 && (
                    <button type="button" onClick={addTimelineEvent}
                      className="mt-3 w-full py-2.5 rounded-xl border-2 border-dashed border-love-200 text-love-500 text-sm font-semibold hover:bg-love-50 transition">
                      + Adicionar momento especial
                    </button>
                  )}
                </div>
              </>
            )}

            {/* Campo Spotify */}
            <SpotifyField value={form.musicUrl} onChange={v => set('musicUrl', v)} />

            {/* Fotos — limitado pelo plano */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                {isPremium
                  ? <>Fotos de vocês <span className="normal-case font-normal text-gray-400">(até 10 fotos — plano Premium)</span></>
                  : <>Fotos do casal <span className="normal-case font-normal text-gray-400">(até 3 fotos — plano Básico)</span></>
                }
              </label>

              {/* Botao de upload — esconde se atingiu limite do plano */}
              {form.photos.length < maxPhotos && (
                <>
                  <label htmlFor="fotos"
                    className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-love-200 rounded-xl p-5 cursor-pointer hover:border-love-400 hover:bg-love-50 transition">
                    <span className="text-2xl">📷</span>
                    <span className="text-sm text-gray-500 font-medium">
                      {isPremium ? 'Clique para adicionar fotos' : 'Clique para adicionar a foto'}
                    </span>
                    <span className="text-xs text-gray-400">Só vocês terão acesso — página 100% privada</span>
                  </label>
                  <input id="fotos" type="file" multiple={isPremium} accept="image/*" onChange={addPhotos} className="hidden" />
                </>
              )}

              {!isPremium && form.photos.length >= 1 && (
                <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-1">
                  Plano Básico permite apenas 1 foto. Quer mais fotos? Selecione o Premium acima.
                </p>
              )}

              {form.photos.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {form.photos.map((p, i) => (
                    <div key={i} className="relative group">
                      <img src={URL.createObjectURL(p)} alt="" className="w-full h-16 object-cover rounded-lg" />
                      <button type="button" onClick={() => removePhoto(i)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {message && (
              <div className={`p-4 rounded-xl text-sm font-semibold ${message.startsWith('✅') ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                {message}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="lp-btn w-full rounded-xl py-4 text-base disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? '❤️ Criando...' : `Criar nossa página ${isPremium ? 'Premium' : 'Básica'} ❤️`}
            </button>
            <p className="text-center text-gray-400 text-xs">Pagamento seguro via Stripe 🔒</p>
          </motion.form>
        </div>
      </ClipSection>

      {/* FOOTER */}
      <footer className="py-14 px-4 text-center bg-[#120A10] border-t border-white/10">
        <svg viewBox="0 0 24 24" className="w-6 h-6 mx-auto animate-heartbeat opacity-70" aria-hidden="true"><path d={HEART_PATH} fill="#FF5C7A" /></svg>
        <FooterSignature />
        <p className="lp-mono text-[11px] uppercase tracking-[0.18em] text-white/55 mt-3">Feito com amor para casais apaixonados · 2026</p>
      </footer>
    </div>
    </MotionConfig>
  )
}
