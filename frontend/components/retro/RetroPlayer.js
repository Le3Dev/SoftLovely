import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { X, RotateCcw } from 'lucide-react'
import { RESPECT_REDUCED_MOTION } from '../../lib/scrollMotion'
import { computeRetroStats } from '../../lib/retroStats'
import { useStoryMusic } from '../story/StoryMusic'
import { retroCss } from './retroStyles'
import { SlideOpening, SlideTime, SlideMoments, SlidePhotos, SlideMusic, SlideMonth, SlideNext } from './RetroSlides'
import { SlideCard } from './RetroCard'

/* Player de stories: barra segmentada, toque dir/esq, segurar pausa, setas, Esc. */

function mix(hex, to, t) {
  const h = /^#?([0-9a-f]{6})$/i.exec(hex || '')?.[1] || 'C9184A'
  const a = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
  const b = [0, 2, 4].map(i => parseInt(to.replace('#', '').slice(i, i + 2), 16))
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

const TONES = {
  dark: { '--bg': '#130D0B', '--fg': '#EFE6D8', '--mut': '#A89B8B', '--rule': 'rgba(239,230,216,.05)', '--rule2': 'rgba(239,230,216,.25)' },
  light: { '--bg': '#EFE6D8', '--fg': '#1A120E', '--mut': '#5E5043', '--rule': 'rgba(26,18,14,.07)', '--rule2': 'rgba(26,18,14,.3)' },
}

export default function RetroPlayer({ data, hash }) {
  const router = useRouter()
  const { couple, coupleName, events, themeColor } = data
  const music = useStoryMusic(couple?.musicUrl)
  const stats = useMemo(() => computeRetroStats(couple.anniversaryDate, events), [couple.anniversaryDate, events])
  const accentLight = useMemo(() => mix(themeColor, '#ffffff', 0.4), [themeColor])
  const accentDark = useMemo(() => mix(themeColor, '#000000', 0.22), [themeColor])
  const fwColors = useMemo(() => [accentLight, '#EFE6D8', '#FFC857', mix(themeColor, '#ffffff', 0.65)], [accentLight, themeColor])

  const [reduce, setReduce] = useState(false)
  useEffect(() => { setReduce(RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches) }, [])

  /* só entram as telas que têm dado */
  const stories = useMemo(() => [
    { id: 'abertura', C: SlideOpening, dur: 6500, tone: 'dark' },
    couple.anniversaryDate && { id: 'tempo', C: SlideTime, dur: 8000, tone: 'light' },
    stats.moments.length > 0 && { id: 'momentos', C: SlideMoments, dur: 8800, tone: 'dark' },
    stats.photos.length > 0 && { id: 'fotos', C: SlidePhotos, dur: 8000, tone: 'dark' },
    couple.musicUrl && { id: 'trilha', C: SlideMusic, dur: 9000, tone: 'light' },
    stats.bestMonth != null && { id: 'mes', C: SlideMonth, dur: 7500, tone: 'light' },
    stats.nextAnniv && { id: 'proximo', C: SlideNext, dur: 8500, tone: 'dark' },
    { id: 'card', C: SlideCard, dur: Infinity, tone: 'dark' },
  ].filter(Boolean), [couple.anniversaryDate, couple.musicUrl, stats])

  const [idx, setIdx] = useState(0)
  const [held, setHeld] = useState(false)
  const [hidden, setHidden] = useState(false)
  const paused = held || hidden
  const elapsed = useRef(0)
  const barsRef = useRef(null)
  const curBar = useRef(null)
  const stageRef = useRef(null)
  const press = useRef({ active: false, held: false, t: null })
  const last = stories.length - 1

  const goTo = useCallback(i => {
    const n = Math.max(0, Math.min(last, i))
    elapsed.current = 0
    setIdx(n)
  }, [last])
  const next = useCallback(() => setIdx(i => { elapsed.current = 0; return Math.min(last, i + 1) }), [last])
  const prev = useCallback(() => setIdx(i => { elapsed.current = 0; return Math.max(0, i - 1) }), [])
  const close = useCallback(() => {
    try { sessionStorage.setItem(`retro-voltar:${hash}`, '1') } catch {}
    router.push(`/c/${hash}`)
  }, [router, hash])

  useEffect(() => {
    barsRef.current?.querySelectorAll('i').forEach(el => { el.style.transform = '' })
  }, [idx])

  /* relógio da tela atual (a barra é atualizada direto no DOM, sem re-render) */
  useEffect(() => {
    const dur = stories[idx].dur
    if (!isFinite(dur)) return
    let raf, t0 = performance.now()
    const tick = now => {
      raf = requestAnimationFrame(tick)
      if (paused) { t0 = now; return }
      elapsed.current += now - t0; t0 = now
      const p = Math.min(1, elapsed.current / dur)
      if (curBar.current) curBar.current.style.transform = `scaleX(${p})`
      if (p >= 1) { cancelAnimationFrame(raf); next() }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [idx, paused, stories, next])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'Escape') close()
    }
    const onVis = () => setHidden(document.hidden)
    window.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVis)
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis) }
  }, [next, prev, close])

  /* toque: esquerda volta, direita avança, segurar pausa */
  const onDown = e => {
    if (e.target.closest('button,a')) return
    clearTimeout(press.current.t)
    press.current = { active: true, held: false, t: setTimeout(() => { press.current.held = true; setHeld(true) }, 220) }
  }
  const endPress = () => { clearTimeout(press.current.t); press.current.active = false; setHeld(false) }
  const onUp = e => {
    const p = press.current
    if (!p.active) return
    const wasHeld = p.held
    endPress()
    if (wasHeld) return
    const r = stageRef.current.getBoundingClientRect()
    if (e.clientX - r.left < r.width * 0.3) prev(); else next()
  }

  const story = stories[idx]
  const tone = TONES[story.tone]
  const d = {
    stats, coupleName, couple, photos: data.photos, coverPhoto: data.coverPhoto, resolveUrl: data.resolveUrl,
    music, reduce, hash, paused, fwColors, accentLight,
  }
  const C = story.C
  const pad = n => String(n).padStart(2, '0')

  return (
    <div className={`rt-root${paused ? ' rt-paused' : ''}${reduce ? ' rt-reduce' : ''}`}>
      <style>{retroCss}</style>
      <div ref={stageRef} className="rt-stage" role="region" aria-roledescription="stories" aria-label={`Retrospectiva ${stats.year} de ${coupleName}`}
        style={{ ...tone, '--acc': story.tone === 'dark' ? accentLight : accentDark, '--bg-stage': tone['--bg'] }}
        onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={endPress} onPointerLeave={endPress}>
        <div className="rt-top">
          <div className="rt-bars" ref={barsRef} role="progressbar" aria-valuemin={1} aria-valuemax={stories.length} aria-valuenow={idx + 1} aria-label="Progresso">
            {stories.map((s, i) => (
              <div key={s.id} className={`rt-bar${i < idx || (i === idx && !isFinite(s.dur)) ? ' done' : ''}`}>
                <i ref={i === idx ? curBar : null} />
              </div>
            ))}
          </div>
          <div className="rt-row">
            <span className="rt-mono" style={{ fontSize: '2.8cqw' }}>{pad(idx + 1)} / {pad(stories.length)}</span>
            <span style={{ display: 'flex' }}>
              <button type="button" className="rt-ibtn" aria-label="Rever a retrospectiva do início" onClick={() => goTo(0)}><RotateCcw size={18} /></button>
              <button type="button" className="rt-ibtn" aria-label="Fechar e voltar à página do casal" onClick={close}><X size={22} /></button>
            </span>
          </div>
        </div>

        <div key={story.id} className={`rt-slide${story.id === 'card' ? ' rt-final' : ''}`} aria-live="polite">
          <C d={d} onRestart={() => goTo(0)} />
        </div>
        {held && <span className="rt-pausemark rt-mono">pausado</span>}
        <span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          Use as setas do teclado para navegar e Esc para sair.
        </span>
      </div>
    </div>
  )
}
