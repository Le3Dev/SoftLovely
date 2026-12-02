import { memo, useState } from 'react'
import { useSafeReducedMotion } from '../../lib/scrollMotion'

/* Placar de estação (split-flap): cada dígito é uma plaquinha que vira
   quando o valor muda. Só o dígito que mudou re-renderiza. */

function Half({ ch, bottom }) {
  return (
    <span className="fx1-half" style={bottom ? { top: '50%' } : { top: 0 }}>
      <span className="fx1-glyph" style={{ top: bottom ? '-100%' : 0 }}>{ch}</span>
    </span>
  )
}

const Flap = memo(function Flap({ v, reduce }) {
  const [st, setSt] = useState({ cur: v, prev: v, n: 0 })
  if (st.cur !== v) setSt({ cur: v, prev: st.cur, n: st.n + 1 })
  const animate = !reduce && st.n > 0
  return (
    <span className="fx1-cell">
      <Half ch={st.cur} />
      <Half ch={animate ? st.prev : st.cur} bottom />
      {animate && (
        <span key={st.n} aria-hidden="true">
          <span className="fx1-flap fx1-flap-top"><Half ch={st.prev} /></span>
          <span className="fx1-flap fx1-flap-bottom"><Half ch={st.cur} bottom /></span>
        </span>
      )}
      <span className="fx1-seam" />
    </span>
  )
})

export function SplitFlapNumber({ value, digits, label }) {
  const reduce = useSafeReducedMotion()
  const str = String(Math.max(0, value)).padStart(digits, '0')
  const cells = []
  for (let i = 0; i < str.length; i++) {
    const fromRight = str.length - i
    cells.push(<Flap key={`d${fromRight}`} v={str[i]} reduce={reduce} />)
    if (fromRight > 1 && (fromRight - 1) % 3 === 0) cells.push(<span key={`s${fromRight}`} className="fx1-dot" aria-hidden="true" />)
  }
  const fs = `min(4.6rem, ${Math.floor(78 / (digits * 0.72 + Math.floor((digits - 1) / 3) * 0.3))}vw)`
  return (
    <div role="img" aria-label={label} className="fx1-board" style={{ fontSize: fs }}>
      {cells}
      <style jsx global>{`
        .fx1-board { display: inline-flex; align-items: center; gap: 0.07em; line-height: 1 }
        .fx1-cell { position: relative; display: inline-block; width: 0.66em; height: 1.1em; perspective: 0.9em;
          background: #1b0912; border-radius: 0.09em; color: #fff; font-weight: 900; font-variant-numeric: tabular-nums;
          box-shadow: 0 0.08em 0.3em rgba(40,0,20,0.45), inset 0 0 0 1px rgba(255,255,255,0.1) }
        .fx1-half { position: absolute; left: 0; right: 0; height: 50%; overflow: hidden; border-radius: 0.09em; backface-visibility: hidden }
        .fx1-glyph { position: absolute; left: 0; right: 0; height: 200%; display: flex; align-items: center; justify-content: center }
        .fx1-seam { position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: rgba(0,0,0,0.75); z-index: 5 }
        .fx1-flap { position: absolute; inset: 0; z-index: 4; pointer-events: none }
        .fx1-flap-top { transform-origin: 50% 50%; clip-path: inset(0 0 50% 0); animation: fx1-flipTop 110ms cubic-bezier(.4,0,.8,.4) forwards }
        .fx1-flap-bottom { transform-origin: 50% 50%; clip-path: inset(50% 0 0 0); animation: fx1-flipBottom 130ms 100ms cubic-bezier(.2,.8,.3,1) backwards; }
        .fx1-flap .fx1-half { background: #1b0912 }
        .fx1-dot { width: 0.14em; height: 0.14em; border-radius: 50%; background: rgba(255,255,255,0.8); align-self: flex-end; margin-bottom: 0.14em }
        @keyframes fx1-flipTop { from { transform: rotateX(0) } to { transform: rotateX(-90deg) } }
        @keyframes fx1-flipBottom { from { transform: rotateX(90deg) } to { transform: rotateX(0) } }
      `}</style>
    </div>
  )
}
