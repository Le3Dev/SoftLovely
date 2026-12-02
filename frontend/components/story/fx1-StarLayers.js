import { useEffect, useState } from 'react'
import { motion, useTransform } from 'framer-motion'
import { useSafeReducedMotion } from '../../lib/scrollMotion'

/* Estrelas em 3 camadas com parallax ligado ao scroll do capítulo.
   Cada camada é UM elemento com vários box-shadow (barato no mobile).
   As posições são sorteadas só no cliente (sem divergência de SSR). */
const LAYERS = [
  { n: 46, size: 1, alpha: 0.5, shift: -6 },   // fundo: quase parada
  { n: 26, size: 2, alpha: 0.75, shift: -16 },
  { n: 10, size: 3, alpha: 0.95, shift: -34 }, // frente: passa rápido
]

export function StarLayers({ p }) {
  const reduce = useSafeReducedMotion()
  const [layers, setLayers] = useState(null)
  useEffect(() => {
    setLayers(LAYERS.map(l =>
      Array.from({ length: l.n }, () => `${(Math.random() * 100).toFixed(1)}vw ${(Math.random() * 140).toFixed(1)}vh 0 0 rgba(235,240,255,${l.alpha})`).join(',')))
  }, [])
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      {layers && LAYERS.map((l, i) => <Layer key={i} p={p} shadows={layers[i]} l={l} reduce={reduce} />)}
    </div>
  )
}

function Layer({ p, shadows, l, reduce }) {
  const y = useTransform(p, [0, 1], ['0vh', `${reduce ? 0 : l.shift}vh`])
  return (
    <motion.span className="absolute left-0 top-0 block rounded-full"
      style={{ width: l.size, height: l.size, y, boxShadow: shadows, willChange: 'transform' }} />
  )
}
