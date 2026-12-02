import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Play, Pause, ArrowRight } from 'lucide-react'
import { MONTHS_SHORT, MONTHS_LONG } from '../../lib/retroStats'

/* As telas da retrospectiva. Cada uma recebe `d` (dados prontos) e anima de um jeito:
   odômetro, embaralhar, cartas na mesa, mosaico, vinil, calendário e fogos. */

const fmt = n => Number(n).toLocaleString('pt-BR')

/* texto que embaralha (dígitos/letras) e vai assentando da esquerda para a direita */
function useScramble(target, { delay = 0, dur = 1500, reduce = false } = {}) {
  const [txt, setTxt] = useState(reduce ? target : '')
  useEffect(() => {
    if (reduce) { setTxt(target); return }
    const t0 = performance.now() + delay
    const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const id = setInterval(() => {
      const p = Math.min(1, Math.max(0, (performance.now() - t0) / dur))
      const n = target.length
      setTxt([...target].map((ch, i) => {
        if (!/[0-9A-Za-zÀ-ú]/.test(ch) || p >= (i + 1) / n) return ch
        return /[0-9]/.test(ch) ? String(Math.floor(Math.random() * 10)) : L[Math.floor(Math.random() * 26)]
      }).join(''))
      if (p >= 1) clearInterval(id)
    }, 55)
    return () => clearInterval(id)
  }, [target, delay, dur, reduce])
  return txt || target.replace(/[0-9A-Za-zÀ-ú]/g, '0')
}

function Scr({ text, delay, dur, reduce, className = '', as: Tag = 'span' }) {
  return <Tag className={className} aria-label={text}><span aria-hidden="true">{useScramble(text, { delay, dur, reduce })}</span></Tag>
}

function useAfter(ms, reduce) {
  const [on, setOn] = useState(false)
  useEffect(() => { const t = setTimeout(() => setOn(true), reduce ? 0 : ms); return () => clearTimeout(t) }, [ms, reduce])
  return on
}

/* 1 — abertura: o ano rola como um odômetro */
export function SlideOpening({ d }) {
  const go = useAfter(150, d.reduce)
  const digits = String(d.stats.year).split('').map(Number)
  return (
    <>
      <span className="rt-mono rt-kick" style={{ marginTop: 'auto' }}>Retrospectiva</span>
      <div className="rt-odo rt-serif rt-open" role="img" aria-label={String(d.stats.year)}>
        {digits.map((dg, i) => {
          const len = 10 * (i + 1) + dg + 1
          return (
            <span className="rt-col" key={i} aria-hidden="true">
              <div style={{ transform: go ? `translateY(-${len - 1}em)` : 'none', transitionDelay: `${i * 140}ms` }}>
                {Array.from({ length: len }, (_, k) => <span key={k}>{k % 10}</span>)}
              </div>
            </span>
          )
        })}
      </div>
      <div className="rt-rule" />
      <span className="rt-mono rt-kick rt-fade" style={{ animationDelay: '.9s' }}>de</span>
      <h1 className="rt-h rt-serif rt-name rt-fade" style={{ animationDelay: '1.1s' }}>{d.coupleName}</h1>
      <p className="rt-p rt-fade" style={{ animationDelay: '1.5s', marginTop: '6cqw', marginBottom: 'auto' }}>
        Um ano inteiro de vocês, em números, cartas e fotos. Toque para avançar.
      </p>
      <span className="rt-side rt-mono">{d.coupleName}</span>
    </>
  )
}

/* 2 — tempo juntos: números e letras embaralham até assentar */
export function SlideTime({ d }) {
  const { stats } = d
  const rows = [
    ['dias', stats.days], ['horas', stats.hours], ['minutos', stats.minutes],
  ]
  return (
    <>
      <Scr as="span" className="rt-mono rt-kick" text="TEMPO JUNTOS" reduce={d.reduce} dur={1100} />
      <p className="rt-p" style={{ marginTop: '2cqw' }}>
        {stats.startedThisYear ? `Desde o começo de vocês, em ${stats.year}:` : `Desde 1º de janeiro de ${stats.year}:`}
      </p>
      <div style={{ marginTop: 'auto' }}>
        {rows.map(([label, n], i) => (
          <div className="rt-count" key={label}>
            <Scr className="rt-big rt-serif" text={fmt(n)} delay={300 + i * 450} dur={1300} reduce={d.reduce} />
            <small className="rt-mono">{label}</small>
          </div>
        ))}
      </div>
      <p className="rt-p rt-fade" style={{ animationDelay: '2.2s', fontSize: '3.8cqw' }}>
        ≈ <b className="rt-acc">{fmt(stats.heartbeats)}</b> batidas de coração, no mesmo compasso.
      </p>
    </>
  )
}

/* 3 — momentos: cartas se espalham na mesa e uma sobe para o destaque */
const SPREAD = [[-22, -12, -9], [22, -9, 7], [-18, 12, 6], [23, 14, -6], [0, -19, 3], [1, 21, -4]]
export function SlideMoments({ d }) {
  const all = d.stats.moments
  const list = all.length <= 6 ? all : Array.from({ length: 6 }, (_, i) => all[Math.round(i * (all.length - 1) / 5)])
  let hl = list.findLastIndex ? list.findLastIndex(e => e.imageUrl) : -1
  if (hl < 0) hl = list.findIndex(e => e.description)
  if (hl < 0) hl = Math.floor(list.length / 2)
  const [phase, setPhase] = useState(d.reduce ? 2 : 0)
  useEffect(() => {
    if (d.reduce) return
    const a = setTimeout(() => setPhase(1), 120), b = setTimeout(() => setPhase(2), 3300)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [d.reduce])
  const e = list[hl]
  return (
    <>
      <span className="rt-mono rt-kick">{fmt(all.length)} {all.length === 1 ? 'momento' : 'momentos'} em {d.stats.year}</span>
      <h2 className="rt-h rt-serif" style={{ fontSize: '11cqw', marginTop: '2cqw' }}>O que ficou <i className="rt-acc">guardado</i></h2>
      <div className="rt-table">
        {list.map((ev, i) => {
          const sp = SPREAD[i % SPREAD.length]
          const isHl = i === hl
          const tf = phase === 0 ? `translate(0,0) rotate(${(i - 2) * 1.5}deg) scale(.85)`
            : phase === 1 ? `translate(${sp[0]}cqw,${sp[1]}cqw) rotate(${sp[2]}deg)`
            : isHl ? 'translate(0,2cqw) rotate(0deg) scale(1.42)' : `translate(${sp[0] * 1.1}cqw,${sp[1] * 1.1}cqw) rotate(${sp[2]}deg) scale(.88)`
          return (
            <article key={i} className={`rt-card${phase === 2 && isHl ? ' hl' : ''}`}
              style={{ transform: tf, opacity: phase === 0 ? 0 : phase === 2 && !isHl ? .38 : 1, zIndex: isHl && phase === 2 ? 10 : i,
                transitionDelay: phase === 1 ? `${i * 110}ms` : '0ms' }}>
              <em className="rt-mono">{ev.date.getDate()} {MONTHS_SHORT[ev.date.getMonth()]}</em>
              {ev.imageUrl ? <div className="ph" style={{ backgroundImage: `url(${d.resolveUrl(ev.imageUrl)})` }} /> : <div style={{ flex: 1 }} />}
              <b className="rt-serif">{ev.title || 'Um momento'}</b>
            </article>
          )
        })}
      </div>
      <p className="rt-p rt-cap" style={{ opacity: phase === 2 ? 1 : 0, transition: 'opacity .6s .4s' }}>
        {e?.description ? (e.description.length > 110 ? e.description.slice(0, 107) + '…' : e.description) : e?.title}
      </p>
    </>
  )
}

/* 4 — fotos: o mosaico monta peça a peça e uma foto se revela */
export function SlidePhotos({ d }) {
  const photos = d.stats.photos
  const n = photos.length
  const reveal = useAfter(3000, d.reduce)
  const feat = photos[n - 1]
  return (
    <>
      <span className="rt-mono rt-kick">{fmt(n)} {n === 1 ? 'foto' : 'fotos'} de {d.stats.year}</span>
      <h2 className="rt-h rt-serif" style={{ fontSize: '11cqw', marginTop: '2cqw' }}>Quadro a <i className="rt-acc">quadro</i></h2>
      <div className="rt-mosaic">
        {Array.from({ length: 12 }, (_, i) => {
          const col = i % 3, row = Math.floor(i / 3)
          const bg = n === 1
            ? { backgroundImage: `url(${photos[0].url})`, backgroundSize: '300% 400%', backgroundPosition: `${col * 50}% ${row * 33.33}%` }
            : { backgroundImage: `url(${photos[i % n].url})` }
          return <div key={i} className="rt-tile" style={{ ...bg, animationDelay: d.reduce ? '0s' : `${((i * 5) % 12) * 0.14}s` }} />
        })}
        <figure className={`rt-reveal${reveal ? ' on' : ''}`} style={{ backgroundImage: `url(${feat.url})`, margin: 0 }}>
          <figcaption className="rt-serif">{feat.title}</figcaption>
        </figure>
      </div>
    </>
  )
}

/* 5 — trilha: vinil girando enquanto a música toca */
export function SlideMusic({ d }) {
  const { music } = d
  useEffect(() => { music.play(); return () => music.pause() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const { track, playing } = music
  const late = useAfter(4000, false)
  return (
    <>
      <span className="rt-mono rt-kick">A trilha de vocês</span>
      <div className="rt-vinyl-wrap" style={{ position: 'relative' }}>
        <div className={`rt-vinyl${playing ? ' on' : ''}`} aria-hidden="true">
          <div className="rt-label" style={track?.albumArt ? { backgroundImage: `url(${track.albumArt})` } : undefined} />
        </div>
        <div className={`rt-arm${playing ? ' on' : ''}`} aria-hidden="true" />
      </div>
      <div style={{ marginTop: 'auto' }}>
        <h2 className="rt-h rt-serif" style={{ fontSize: '9.5cqw', lineHeight: 1.02 }}>{track?.name || 'A música de vocês'}</h2>
        <p className="rt-p" style={{ marginTop: '2cqw' }}>{track?.artist || (late ? 'a prévia não está disponível agora.' : 'procurando a faixa…')}</p>
        <button type="button" className="rt-btn" style={{ marginTop: '5cqw' }} onClick={music.toggle} disabled={!track}
          aria-label={playing ? 'Pausar música' : 'Tocar música'}>
          {playing ? <Pause size={18} /> : <Play size={18} />} {playing ? 'Pausar' : 'Tocar'}
        </button>
      </div>
    </>
  )
}

/* 6 — mês mais especial: o calendário acende até parar no vencedor */
export function SlideMonth({ d }) {
  const { perMonth, bestMonth, bestCount } = d.stats
  const [cur, setCur] = useState(d.reduce ? bestMonth : -1)
  useEffect(() => {
    if (d.reduce) return
    let i = -1
    const id = setInterval(() => { i += 1; setCur(i); if (i >= bestMonth) clearInterval(id) }, 170)
    return () => clearInterval(id)
  }, [bestMonth, d.reduce])
  const done = cur >= bestMonth
  return (
    <>
      <span className="rt-mono rt-kick">O mês mais especial</span>
      <div className="rt-months">
        {MONTHS_SHORT.map((m, i) => (
          <div key={m} className={`rt-m rt-mono${perMonth[i] ? ' has' : ''}${i === cur && !done ? ' cur' : ''}${done && i === bestMonth ? ' win' : ''}`}>
            <span>{m}</span>
            <span className="dots" aria-hidden="true">{Array.from({ length: Math.min(perMonth[i], 6) }, (_, k) => <i key={k} />)}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 'auto', opacity: done ? 1 : 0, transform: done ? 'none' : 'translateY(3cqw)', transition: 'all .7s cubic-bezier(.2,.7,.2,1)' }}>
        <h2 className="rt-h rt-serif rt-acc" style={{ fontSize: '17cqw', fontStyle: 'italic' }}>{MONTHS_LONG[bestMonth]}</h2>
        <p className="rt-p" style={{ marginTop: '3cqw' }}>
          {bestCount} {bestCount === 1 ? 'momento guardado' : 'momentos guardados'} — foi aqui que vocês mais escreveram a história.
        </p>
      </div>
    </>
  )
}

/* fogos de partículas em canvas (só existe enquanto esta tela está ativa) */
function Fireworks({ paused, reduce, colors }) {
  const ref = useRef(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  useEffect(() => {
    const c = ref.current
    if (!c || reduce) return
    const ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const r = c.getBoundingClientRect()
    c.width = r.width * dpr; c.height = r.height * dpr
    let parts = [], last = performance.now(), next = 300, raf
    const burst = () => {
      const x = c.width * (0.2 + Math.random() * 0.6), y = c.height * (0.12 + Math.random() * 0.4)
      const col = colors[Math.floor(Math.random() * colors.length)]
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2 + Math.random() * 0.2, s = (1.2 + Math.random() * 3.2) * dpr
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col })
      }
    }
    const tick = now => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(40, now - last) / 16.7
      last = now
      if (pausedRef.current) return
      next -= dt * 16.7
      if (next <= 0) { burst(); next = 700 + Math.random() * 700 }
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,.16)'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.globalCompositeOperation = 'lighter'
      parts = parts.filter(p => p.life > 0)
      for (const p of parts) {
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.045 * dpr
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.012 * dt
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = p.col
        ctx.fillRect(p.x, p.y, 2.4 * dpr, 2.4 * dpr)
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduce, colors])
  return <canvas ref={ref} className="rt-fw" aria-hidden="true" />
}

/* 7 — o próximo ano: contagem regressiva e fogos */
export function SlideNext({ d }) {
  const { stats, hash } = d
  const days = useScramble(String(stats.daysToAnniv), { dur: 1400, reduce: d.reduce })
  return (
    <>
      <Fireworks paused={d.paused} reduce={d.reduce} colors={d.fwColors} />
      <span className="rt-mono rt-kick">{stats.nextYear} vem aí</span>
      <div className="rt-next rt-serif" aria-label={`${stats.daysToAnniv} dias`}><span aria-hidden="true">{days}</span></div>
      <p className="rt-mono rt-kick" style={{ marginTop: '3cqw', color: 'var(--fg)' }}>dias para o aniversário</p>
      <p className="rt-p" style={{ margin: '3cqw 0 6cqw' }}>
        {stats.nextYears > 0 ? `Vão ser ${stats.nextYears} ${stats.nextYears === 1 ? 'ano' : 'anos'} de vocês. ` : ''}A próxima página ainda está em branco.
      </p>
      <Link href={`/c/${hash}`} onClick={() => { try { sessionStorage.setItem(`retro-voltar:${hash}`, '1') } catch {} }} className="rt-btn" style={{ alignSelf: 'flex-start' }}>
        Começar o próximo capítulo <ArrowRight size={18} />
      </Link>
    </>
  )
}
