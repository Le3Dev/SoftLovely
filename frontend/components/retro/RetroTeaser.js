import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Film } from 'lucide-react'
import { retroCss } from './retroStyles'

/* Capítulo-convite da página do casal + botão fixo discreto */

function useInView() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

export function RetroTeaser({ hash, stats, coupleName }) {
  const [ref, seen] = useInView()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return
    const t0 = performance.now(), target = stats.days
    let raf
    const tick = now => {
      const p = Math.min(1, (now - t0) / 1800)
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, stats.days])

  return (
    <section ref={ref} id="retrospectiva" className="rt-tz" aria-labelledby="rt-tz-title" style={{ '--fg': '#EFE6D8', '--bg': '#120C0A', '--acc': '#FF8FA3' }}>
      <style>{retroCss}</style>
      <div className="rt-tz-in">
        <div>
          <p className="rt-mono" style={{ fontSize: 12, color: '#A89B8B', margin: 0 }}>Capítulo novo · stories</p>
          <h2 id="rt-tz-title" className="rt-tz-year">
            <span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Retrospectiva </span>
            {stats.year}
          </h2>
          <p className="rt-serif" style={{ fontSize: 'clamp(26px,5vw,40px)', fontStyle: 'italic', margin: '12px 0 0', lineHeight: 1.1 }}>
            o ano de {coupleName || 'vocês'}, em tela cheia.
          </p>
          <p style={{ color: '#A89B8B', fontSize: 16, lineHeight: 1.55, maxWidth: 440, margin: '20px 0 28px' }}>
            Os dias, os momentos e as fotos de {stats.year} viram stories. No fim, um card pronto para baixar e mandar para quem vocês quiserem.
          </p>
          <Link href={`/c/${hash}/retrospectiva`} className="rt-btn" style={{ fontSize: 12, padding: '0 22px', width: 'fit-content' }}>
            Abrir a retrospectiva <ArrowRight size={16} />
          </Link>
        </div>
        <div className="rt-tz-prev rt-serif" aria-hidden="true">
          <div style={{ display: 'flex', gap: 4 }}>
            {[0, 1, 2, 3].map(i => (
              <span key={i} style={{ flex: 1, height: 3, background: 'rgba(26,18,14,.25)', overflow: 'hidden' }}>
                <i style={{ display: 'block', height: '100%', background: '#1A120E', transformOrigin: 'left', transform: seen ? 'scaleX(1)' : 'scaleX(0)', transition: `transform 1.4s ${0.3 + i * 0.5}s cubic-bezier(.2,.7,.2,1)` }} />
              </span>
            ))}
          </div>
          <span className="rt-mono" style={{ fontSize: 10, marginTop: 14, color: '#5E5043' }}>Retrospectiva {stats.year}</span>
          <span style={{ fontSize: 'clamp(64px,16vw,96px)', lineHeight: 1, marginTop: 'auto', letterSpacing: '-.05em', fontVariantNumeric: 'tabular-nums' }}>{n.toLocaleString('pt-BR')}</span>
          <span className="rt-mono" style={{ fontSize: 10, color: '#5E5043', borderTop: '1px solid #1A120E', paddingTop: 8, marginTop: 8 }}>dias juntos em {stats.year}</span>
        </div>
      </div>
    </section>
  )
}

export function RetroFab({ hash, year }) {
  return (
    <Link href={`/c/${hash}/retrospectiva`} className="rt-fab" aria-label={`Abrir a retrospectiva ${year}`}>
      <style>{retroCss}</style>
      <Film size={15} aria-hidden="true" /> {year}
    </Link>
  )
}
