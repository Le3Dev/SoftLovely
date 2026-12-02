import { useEffect, useRef, useState } from 'react'
import { Download, Share2, RotateCcw } from 'lucide-react'
import { MONTHS_LONG } from '../../lib/retroStats'

/* Card final: desenhado em <canvas> 1080x1920 (formato de Stories). */

const W = 1080, H = 1920
const SERIF = 'Georgia, "Iowan Old Style", Palatino, serif'
const MONO = 'ui-monospace, Consolas, Menlo, monospace'
const INK = '#120C0A', PAPER = '#EFE6D8'

function compact(n) { return n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} mi` : n.toLocaleString('pt-BR') }

function mono(ctx, text, x, y, size, color, align = 'left', maxW = 0) {
  const t = text.toUpperCase()
  const setF = s => { ctx.font = `600 ${s}px ${MONO}`; if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(s * 0.1)}px` }
  setF(size)
  while (maxW && size > 30 && ctx.measureText(t).width > maxW) { size -= 1; setF(size) }
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'
  ctx.fillText(t, x, y)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
}

function draw(canvas, o, img) {
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(239,230,216,.28)'; ctx.lineWidth = 2
  ctx.strokeRect(48, 48, W - 96, H - 96)

  mono(ctx, 'Retrospectiva', 96, 140, 38, 'rgba(239,230,216,.85)')
  mono(ctx, String(o.year), W - 96, 140, 38, o.accent, 'right')

  /* foto (ou o ano gigante, quando não há foto) */
  const px = 96, py = 200, pw = W - 192, ph = 720
  if (img) {
    const s = Math.max(pw / img.width, ph / img.height)
    const sw = pw / s, sh = ph / s
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, px, py, pw, ph)
    ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.strokeRect(px, py, pw, ph)
  } else {
    ctx.fillStyle = o.accent; ctx.fillRect(px, py, pw, ph)
    ctx.fillStyle = INK; ctx.font = `400 460px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(String(o.year), W / 2, py + ph / 2 + 20)
  }

  /* nomes, reduzidos até caberem */
  let size = 140
  ctx.font = `italic 400 ${size}px ${SERIF}`
  while (ctx.measureText(o.coupleName).width > W - 192 && size > 56) { size -= 4; ctx.font = `italic 400 ${size}px ${SERIF}` }
  ctx.fillStyle = PAPER; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  ctx.fillText(o.coupleName, 96, 1060)
  ctx.fillStyle = PAPER; ctx.globalAlpha = 0.5; ctx.fillRect(96, 1110, W - 192, 2); ctx.globalAlpha = 1

  /* números em grade 2x2 */
  const cells = [
    [o.days.toLocaleString('pt-BR'), 'dias juntos em ' + o.year],
    o.moments > 0 && [String(o.moments), o.moments === 1 ? 'momento guardado' : 'momentos guardados'],
    o.bestMonth != null && [MONTHS_LONG[o.bestMonth], 'o mês mais especial'],
    [compact(o.heartbeats), 'batidas de coração'],
  ].filter(Boolean).slice(0, 4)
  cells.forEach(([big, label], i) => {
    const cx = 96 + (i % 2) * 456, cy = 1150 + Math.floor(i / 2) * 290
    let fs = 128
    ctx.font = `400 ${fs}px ${SERIF}`
    while (ctx.measureText(big).width > 430 && fs > 50) { fs -= 4; ctx.font = `400 ${fs}px ${SERIF}` }
    ctx.fillStyle = i === 0 ? o.accent : PAPER; ctx.textAlign = 'left'
    ctx.fillText(big, cx, cy + 140)
    mono(ctx, label, cx, cy + 196, 40, 'rgba(239,230,216,.88)', 'left', 430)
  })

  mono(ctx, 'softlovely', W / 2, H - 96, 34, 'rgba(239,230,216,.7)', 'center')
}

export function SlideCard({ d, onRestart }) {
  const cvRef = useRef(null)
  const [canShare, setCanShare] = useState(false)
  const [busy, setBusy] = useState(false)
  const [erro, setErro] = useState(null)
  const o = {
    year: d.stats.year, coupleName: d.coupleName, days: d.stats.days, moments: d.stats.moments.length,
    bestMonth: d.stats.bestMonth, heartbeats: d.stats.heartbeats, accent: d.accentLight,
  }
  const photoUrl = d.stats.photos[0]?.url || d.coverPhoto || d.photos[0] || null

  useEffect(() => {
    const cv = cvRef.current
    let off = false
    draw(cv, o, null)
    if (photoUrl) {
      const im = new Image()
      im.crossOrigin = 'anonymous'
      im.onload = () => { if (!off) draw(cv, o, im) }
      im.onerror = () => {} // sem CORS: o card fica sem a foto, mas exportável
      im.src = photoUrl
    }
    try {
      const f = new File([new Blob([''])], 'x.png', { type: 'image/png' })
      setCanShare(!!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] })))
    } catch { setCanShare(false) }
    return () => { off = true }
  }, [photoUrl, d.coupleName]) // eslint-disable-line react-hooks/exhaustive-deps

  const blob = () => new Promise((res, rej) => {
    try { cvRef.current.toBlob(b => (b ? res(b) : rej(new Error('vazio'))), 'image/png') } catch (e) { rej(e) }
  })
  const download = async () => {
    setBusy(true); setErro(null)
    try {
      const url = URL.createObjectURL(await blob())
      const a = document.createElement('a')
      a.href = url; a.download = `retrospectiva-${o.year}.png`; a.click()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
    } catch { setErro('Não deu para gerar a imagem. Tente de novo.') }
    setBusy(false)
  }
  const share = async () => {
    setBusy(true); setErro(null)
    try {
      const file = new File([await blob()], `retrospectiva-${o.year}.png`, { type: 'image/png' })
      await navigator.share({ files: [file], title: `Retrospectiva ${o.year}`, text: `${d.coupleName} — ${o.year}` })
    } catch (e) { if (e?.name !== 'AbortError') setErro('Não foi possível compartilhar.') }
    setBusy(false)
  }

  return (
    <>
      <div className="rt-cv"><canvas ref={cvRef} width={W} height={H} role="img" aria-label={`Card da retrospectiva ${o.year} de ${d.coupleName}`} /></div>
      <div className="rt-actions">
        <button type="button" className="rt-btn" onClick={download} disabled={busy} aria-label="Baixar imagem do card"><Download size={16} /> Baixar imagem</button>
        {canShare && <button type="button" className="rt-btn ghost" onClick={share} disabled={busy} aria-label="Compartilhar card"><Share2 size={16} /> Compartilhar</button>}
        <button type="button" className="rt-btn ghost" onClick={onRestart} aria-label="Rever a retrospectiva desde o início"><RotateCcw size={16} /> Rever</button>
      </div>
      {erro && <p role="alert" className="rt-p" style={{ fontSize: '3cqw' }}>{erro}</p>}
    </>
  )
}
