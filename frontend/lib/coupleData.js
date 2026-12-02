import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'

/* Busca e derivação dos dados do casal (casal, parceiros, eventos) —
   usada pela retrospectiva. A página do casal ainda tem a própria cópia. */

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'

export function resolveUrl(url) {
  if (!url) return null
  if (url.startsWith('http')) return url
  return `${API_BASE}${url}`
}

const cap = s => (s ? s.trim().charAt(0).toUpperCase() + s.trim().slice(1) : s)

export function useCoupleData(hash) {
  const [couple, setCouple] = useState(null)
  const [partners, setPartners] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!hash) return
    let off = false
    ;(async () => {
      try {
        const { data: c } = await axios.get(`${API_BASE}/api/couples/hash/${hash}`)
        if (off) return
        setCouple(c)
        if (c.id) {
          try { const { data } = await axios.get(`${API_BASE}/api/partners/c/${c.id}`); if (!off) setPartners(data || []) } catch {}
          try { const { data } = await axios.get(`${API_BASE}/api/events/c/${c.id}`); if (!off) setEvents(data || []) } catch {}
        }
      } catch { if (!off) setError('Página não encontrada') }
      finally { if (!off) setLoading(false) }
    })()
    return () => { off = true }
  }, [hash])

  return useMemo(() => {
    const shownPartners = partners.map(p => ({ ...p, name: cap(p.name) }))
    const names = shownPartners.map(p => p.name).filter(Boolean)
    const coupleName = names.length >= 2 ? `${names[0]} & ${names[1]}` : couple?.slug || ''
    const coverEvent = events.find(e => e.category === 'cover_photo')
    const coverPhoto = coverEvent ? resolveUrl(coverEvent.imageUrl) : null
    const photos = events
      .filter(e => e.imageUrl && e.category !== 'surprise_box' && e.category !== 'cover_photo')
      .map(e => resolveUrl(e.imageUrl))
    return {
      couple, partners: shownPartners, names, coupleName, events, photos, coverPhoto,
      themeColor: couple?.themeColor || '#C9184A', resolveUrl, loading, error,
    }
  }, [couple, partners, events, loading, error])
}
