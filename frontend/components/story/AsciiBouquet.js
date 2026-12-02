import { useEffect, useRef, useState, useMemo } from 'react'
import { useSafeReducedMotion } from '../../lib/scrollMotion'

/* ══════════════════════════════════════════════════
   CAPÍTULO — "Buquê ASCII"
   Um buquê feito só de caracteres, segurado por um gatinho.
   Um único requestAnimationFrame (≈25 fps, só enquanto visível) compõe a
   grade a cada quadro: caule cresce, flores desabrocham em ondas, vento,
   estrelas piscando, gato piscando, "<3" pulsando e pétalas ao tocar.
══════════════════════════════════════════════════ */

const W = 49
const H = 37
const CX = 24
const FRAME_MS = 40
const DEFAULT_THEME = '#ff6fa5'

/* ── cores por "tipo" de célula ── */
const KINDS = {
  fb1:   { color: '#6db8ff', glow: '#3f8cff' },
  fb2:   { color: '#3f7bff', glow: '#2f5cff' },
  fo:    { color: '#ff9a3c', glow: '#ff7a1a' },
  fy:    { color: '#ffd84d', glow: '#ffc400' },
  fw:    { color: '#f6f6f6', glow: '#ffffff' },
  lg:    { color: '#3fbf6a' },
  lw:    { color: '#e4efe6' },
  cn:    { color: '#ffb866' },
  cn2:   { color: '#f1e2c4' },
  st:    { color: '#4fd27a' },
  cat:   { color: '#cfd3dc' },
  eye:   { color: '#ffe27a', glow: '#ffd84d' },
  star:  { color: '#ffe9a8', glow: '#ffe9a8' },
  starD: { color: '#7a7560' },
}

/* ── util determinístico (nada de Math.random no render/SSR) ── */
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/* ── arte base ── */
const FLOWERS = [
  { cx: 9,  cy: 9,  rx: 8,   ry: 5,   pal: 'blue',   core: 'fy' },
  { cx: 39, cy: 8,  rx: 8,   ry: 5,   pal: 'blue',   core: 'fo' },
  { cx: 24, cy: 4,  rx: 9,   ry: 4,   pal: 'white',  core: 'fy' },
  { cx: 17, cy: 11, rx: 6,   ry: 3.5, pal: 'blue',   core: 'fo' },
  { cx: 32, cy: 11, rx: 6,   ry: 3.5, pal: 'white',  core: 'fo' },
  { cx: 24, cy: 9,  rx: 5.5, ry: 3.5, pal: 'orange', core: 'fy' },
]
const PETAL_CHARS = ['#', '@', '%', '=', 'x', '*', '.']
const SCRAMBLE = '#@%=x*+.'

function buildBase() {
  const map = new Map()
  const put = (x, y, ch, k, at, scr) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return
    map.set(y * W + x, { x, y, ch, k, at, scr })
  }

  // flores (cada célula "desabrocha" por distância ao centro do buquê)
  for (const f of FLOWERS) {
    for (let y = Math.floor(f.cy - f.ry - 1); y <= Math.ceil(f.cy + f.ry + 1); y++) {
      for (let x = Math.floor(f.cx - f.rx - 1); x <= Math.ceil(f.cx + f.rx + 1); x++) {
        const dx = (x - f.cx) / f.rx
        const dy = (y - f.cy) / f.ry
        const d = Math.hypot(dx, dy)
        const hh = hash(x, y)
        if (d > 1 - 0.22 * hh || hh > 0.94) continue
        const ang = Math.atan2(dy, dx)
        let k
        if (d < 0.22) k = f.core
        else if (f.pal === 'blue') k = hh > 0.9 ? 'fo' : Math.sin(5 * ang) > 0.25 ? 'fb2' : 'fb1'
        else if (f.pal === 'white') k = hh > 0.88 ? 'fy' : 'fw'
        else k = Math.sin(4 * ang) > 0.3 ? 'fy' : 'fo'
        const ch = d < 0.22 ? '@' : PETAL_CHARS[Math.min(6, Math.floor(d * 7))]
        const dist = Math.hypot(x - CX, (y - 9) * 2)
        put(x, y, ch, k, 1500 + dist * 45, 380)
      }
    }
  }

  // folhas em listras "XXXX" + cone do buquê
  const LEAF = [22, 20, 18, 15, 12, 9, 6, 4]
  const CONE = [5, 5, 4, 4, 3, 3, 2, 1]
  const CONE_CH = ['.', ':', '-', '=', ':', '-', ':', '.']
  for (let i = 0; i < 8; i++) {
    const y = 14 + i
    for (let x = CX - LEAF[i]; x <= CX + LEAF[i]; x++) {
      const at = 900 + (21 - y) * 70 + Math.abs(x - CX) * 14
      const off = Math.abs(x - CX)
      if (off <= CONE[i]) {
        const k = hash(x, y) > 0.55 ? 'cn' : 'cn2'
        put(x, y, CONE_CH[(i + off) % 8], k, at, 300)
      } else {
        const stripe = (Math.floor(x / 4) + y) % 2 === 0
        put(x, y, 'X', stripe ? 'lg' : 'lw', at, 300)
      }
    }
  }

  // caule (cresce de baixo para cima)
  for (let y = 22; y <= 28; y++) put(CX, y, y % 3 === 0 ? '!' : '|', 'st', 200 + (28 - y) * 90, 200)

  return map
}

const BASE = buildBase()

/* ── gato (centralizado, linhas completadas com espaços) ── */
const CAT = [
  '  /\\_____/\\',
  ' /  o   o  \\',
  ' \\    w    /',
  '  \\_______/',
  '  /|  <3  |\\',
  '  \\|_____|/',
  '   U     U',
]
const CAT_TOP = 30
const CAT_X0 = CX - 6
const PAWS_ROW = 29

function buildCat() {
  const cells = []
  const add = (x, y, ch, tag) => cells.push({ x, y, ch, tag })
  ;'(|)'.split('').forEach((ch, i) => add(CX - 1 + i, PAWS_ROW, ch, 'cat'))
  CAT.forEach((line, r) => {
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === ' ') continue
      let tag = 'cat'
      if (ch === 'o') tag = 'eye'
      else if (ch === '<' || (ch === '3' && line[i - 1] === '<')) tag = 'heart'
      add(CAT_X0 + i, CAT_TOP + r, ch, tag)
    }
  })
  return cells
}
const CAT_CELLS = buildCat()

function initialsOf(names) {
  return (names || [])
    .map(n => String(n || '').trim().charAt(0).toUpperCase())
    .filter(Boolean)
    .slice(0, 3)
    .join('&')
}

const PETAL_KINDS = ['fb1', 'fo', 'fy', 'fw', 'fb2']
const PETAL_GLYPHS = ['*', '@', '%', 'o', 'x']

/* ── compõe a grade do quadro (t em ms; Infinity = arte completa) ── */
function compose(t, ctx) {
  const { stars, ribbon, theme, petals, now } = ctx
  const grid = new Array(W * H) // {ch, k, c?} | undefined
  const full = t === Infinity
  const wind = (y) => (full || y >= PAWS_ROW ? 0 : Math.round(Math.sin(t / 850 + y * 0.18) * 1.4 * ((PAWS_ROW - y) / PAWS_ROW)))
  const set = (x, y, cell) => {
    if (x >= 0 && x < W && y >= 0 && y < H) grid[y * W + x] = cell
  }

  // estrelas (atrás de tudo)
  for (const s of stars) {
    const lv = full ? 2 : Math.sin(t / s.p * 6.2832 + s.ph)
    if (lv < -0.15) continue
    set(s.x, s.y, { ch: lv > 0.55 ? s.ch : '.', k: lv > 0.2 ? 'star' : 'starD' })
  }

  // arte base com revelação/embaralho e vento
  BASE.forEach(c => {
    if (t < c.at) return
    const scr = !full && t < c.at + c.scr
    const ch = scr ? SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0] : c.ch
    set(c.x + wind(c.y), c.y, { ch, k: c.k })
  })

  // fita com as iniciais (no caule, acompanha o crescimento)
  if (full || t > 200 + 3 * 90 + 100) {
    const txt = `~{ ${ribbon} }~`
    const x0 = CX - Math.floor(txt.length / 2)
    for (let i = 0; i < txt.length; i++) {
      const inner = i >= 3 && i < txt.length - 3
      set(x0 + i + wind(25), 25, { ch: txt[i], k: 'rb', c: inner ? '#ffffff' : theme, b: inner })
    }
  }

  // gato
  const eyesClosed = !full && t % 3400 > 3250
  const hot = full ? true : Math.sin(t / 330) > 0
  for (const c of CAT_CELLS) {
    if (t < 0) continue
    let cell
    if (c.tag === 'eye') cell = { ch: eyesClosed ? '-' : 'o', k: 'eye' }
    else if (c.tag === 'heart') cell = { ch: c.ch, k: 'heart', c: theme, hot }
    else cell = { ch: c.ch, k: 'cat' }
    set(c.x, c.y, cell)
  }

  // pétalas do toque
  for (const p of petals) {
    const a = (now - p.born) / 1000
    set(Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a + 7 * a * a), { ch: p.ch, k: p.k })
  }
  return grid
}

function styleFor(cell, theme) {
  if (cell.k === 'heart') {
    return { color: cell.c, fontWeight: 700, textShadow: cell.hot ? `0 0 8px ${cell.c}, 0 0 14px ${cell.c}` : `0 0 2px ${cell.c}`, opacity: cell.hot ? 1 : 0.75 }
  }
  if (cell.k === 'rb') {
    return { color: cell.c, fontWeight: 700, textShadow: cell.b ? 'none' : `0 0 6px ${theme}` }
  }
  const d = KINDS[cell.k]
  return d.glow ? { color: d.color, textShadow: `0 0 5px ${d.glow}99` } : { color: d.color }
}

function Rows({ grid, theme }) {
  const out = []
  for (let y = 0; y < H; y++) {
    let x = 0
    while (x < W) {
      const cell = grid[y * W + x]
      if (!cell) {
        let n = 0
        while (x + n < W && !grid[y * W + x + n]) n++
        out.push(' '.repeat(n))
        x += n
        continue
      }
      // agrupa células vizinhas de mesmo estilo
      let text = cell.ch
      let n = 1
      while (x + n < W) {
        const nx = grid[y * W + x + n]
        if (!nx || nx.k !== cell.k || nx.c !== cell.c || nx.hot !== cell.hot || nx.b !== cell.b) break
        text += nx.ch
        n++
      }
      out.push(<span key={`${y}-${x}`} style={styleFor(cell, theme)}>{text}</span>)
      x += n
    }
    out.push('\n')
  }
  return out
}

function phraseFor(names, coupleName) {
  const clean = (names || []).map(n => String(n || '').trim()).filter(Boolean)
  if (coupleName && String(coupleName).trim()) return `${String(coupleName).trim()}, um buquê de todas as flores que ainda vão nascer`
  if (clean.length >= 2) return `${clean.slice(0, -1).join(', ')} & ${clean[clean.length - 1]}, um buquê só de vocês`
  if (clean.length === 1) return `${clean[0]}, um buquê só pra você`
  return 'um buquê pra vocês dois, feito de carinho'
}

export function AsciiBouquet({ names = [], coupleName, themeColor }) {
  const theme = themeColor || DEFAULT_THEME
  const reduce = useSafeReducedMotion()
  const secRef = useRef(null)
  const preRef = useRef(null)
  const [, setTick] = useState(0)
  const [mounted, setMounted] = useState(false)
  const st = useRef({ t: 0, last: 0, raf: 0, visible: false, stars: [], petals: [] })

  const ribbon = useMemo(() => initialsOf(names) || '<3', [names])
  const phrase = useMemo(() => phraseFor(names, coupleName), [names, coupleName])

  // estrelas aleatórias — só no cliente
  useEffect(() => {
    const stars = []
    let guard = 0
    while (stars.length < 30 && guard++ < 400) {
      const x = (Math.random() * W) | 0
      const y = (Math.random() * H) | 0
      if (BASE.has(y * W + x) || (y >= PAWS_ROW - 1 && Math.abs(x - CX) < 9)) continue
      if (y >= 14 && y <= 21 && Math.abs(x - CX) < 24) continue
      stars.push({ x, y, ch: '*x+'[(Math.random() * 3) | 0], p: 1500 + Math.random() * 2800, ph: Math.random() * 6.2832 })
    }
    st.current.stars = stars
    setMounted(true)
  }, [])

  // laço de animação: só roda enquanto a seção está visível
  useEffect(() => {
    const s = st.current
    const el = secRef.current
    if (!mounted || !el) return undefined
    if (reduce) { s.t = Infinity; setTick(n => n + 1); return undefined }

    const loop = (ts) => {
      s.raf = requestAnimationFrame(loop)
      if (!s.last) s.last = ts
      if (ts - s.last < FRAME_MS) return
      s.t += Math.min(ts - s.last, 100)
      s.last = ts
      setTick(n => (n + 1) % 1e9)
    }
    const start = () => { if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(loop) } }
    const stop = () => { cancelAnimationFrame(s.raf); s.raf = 0 }

    if (typeof IntersectionObserver === 'undefined') { start(); return stop }
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; e.isIntersecting ? start() : stop() }, { threshold: 0.2 })
    io.observe(el)
    return () => { io.disconnect(); stop() }
  }, [mounted, reduce])

  const onPointerDown = (e) => {
    const pre = preRef.current
    if (!pre || reduce) return
    const r = pre.getBoundingClientRect()
    const gx = ((e.clientX - r.left) / r.width) * W
    const gy = ((e.clientY - r.top) / r.height) * H
    const s = st.current
    const now = performance.now()
    s.petals = s.petals.filter(p => now - p.born < 2200)
    for (let i = 0; i < 16; i++) {
      const j = (Math.random() * PETAL_KINDS.length) | 0
      s.petals.push({
        x: gx, y: gy, born: now,
        vx: (Math.random() - 0.5) * 18,
        vy: -2 - Math.random() * 7,
        ch: PETAL_GLYPHS[j], k: PETAL_KINDS[j],
      })
    }
  }

  const s = st.current
  const now = typeof performance !== 'undefined' ? performance.now() : 0
  if (s.petals.length) s.petals = s.petals.filter(p => now - p.born < 2200)
  const t = reduce ? Infinity : s.t
  const grid = compose(t, { stars: s.stars, ribbon, theme, petals: s.petals, now })

  return (
    <section ref={secRef} data-chapter="buquê" className="story-section px-4 text-center">
      <div className="relative z-10 flex flex-col items-center">
        <p className="text-xs font-bold uppercase tracking-widest text-white/85">um buquê pra vocês</p>
        <div
          className="mt-4 w-full max-w-full overflow-hidden rounded-3xl"
          style={{ background: '#08080c', padding: '18px 8px', boxShadow: `0 10px 40px rgba(0,0,0,0.35), inset 0 0 0 1px ${theme}33`, maxWidth: 560 }}
        >
          <pre
            ref={preRef}
            role="img"
            aria-label={`Um buquê de flores feito de caracteres, segurado por um gatinho, com as iniciais ${ribbon}`}
            onPointerDown={onPointerDown}
            style={{
              margin: '0 auto',
              width: 'fit-content',
              maxWidth: '100%',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Courier New", monospace',
              fontSize: 'clamp(8px, calc((100vw - 56px) / 30), 15px)',
              lineHeight: 1.08,
              letterSpacing: 0,
              whiteSpace: 'pre',
              overflow: 'hidden',
              cursor: 'pointer',
              userSelect: 'none',
              WebkitUserSelect: 'none',
              touchAction: 'manipulation',
              color: '#ccc',
              textAlign: 'left',
            }}
          >
            <Rows grid={grid} theme={theme} />
          </pre>
        </div>
        <p className="mt-5 font-script text-3xl md:text-4xl text-white text-balance" style={{ textShadow: '0 2px 12px rgba(120,20,40,0.35)' }}>
          {phrase}
        </p>
        <p className="mt-2 text-xs text-white/70">toque no buquê para espalhar pétalas</p>
      </div>
    </section>
  )
}
