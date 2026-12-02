import { DAY_MS, parseLocalDate } from './loveTime'
import { resolveUrl } from './coupleData'

export const MONTHS_SHORT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
export const MONTHS_LONG = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

const BPM = 70 // batidas por minuto de cada coração (estimativa)

/* números do ano corrente do casal */
export function computeRetroStats(anniversaryDate, events = [], now = new Date()) {
  const year = now.getFullYear()
  const start = anniversaryDate ? parseLocalDate(anniversaryDate) : null
  const yearStart = new Date(year, 0, 1)
  const from = start && start > yearStart ? start : yearStart
  const ms = Math.max(0, now - from)
  const days = Math.floor(ms / DAY_MS)
  const hours = Math.floor(ms / 3600000)
  const minutes = Math.floor(ms / 60000)
  const heartbeats = minutes * BPM * 2

  const dated = events
    .filter(e => e.eventDate && e.category !== 'cover_photo')
    .map(e => ({ ...e, date: parseLocalDate(e.eventDate) }))
    .filter(e => !isNaN(e.date) && e.date.getFullYear() === year)
    .sort((a, b) => a.date - b.date)

  const moments = dated.filter(e => e.category === 'timeline')
  const photos = dated.filter(e => e.imageUrl && e.category !== 'surprise_box')
    .map(e => ({ url: resolveUrl(e.imageUrl), title: e.title, date: e.date }))

  const perMonth = Array(12).fill(0)
  moments.forEach(e => { perMonth[e.date.getMonth()]++ })
  const top = Math.max(...perMonth)
  const bestMonth = top > 0 ? perMonth.indexOf(top) : null

  let yearsTogether = 0
  let nextAnniv = null
  if (start) {
    yearsTogether = now.getFullYear() - start.getFullYear()
    const thisYear = new Date(now.getFullYear(), start.getMonth(), start.getDate(), 12)
    if (thisYear > now) yearsTogether -= 1
    nextAnniv = thisYear > now ? thisYear : new Date(now.getFullYear() + 1, start.getMonth(), start.getDate(), 12)
  }
  const daysToAnniv = nextAnniv ? Math.max(0, Math.ceil((nextAnniv - now) / DAY_MS)) : null
  const nextYears = nextAnniv ? nextAnniv.getFullYear() - start.getFullYear() : null

  return {
    year, nextYear: year + 1, days, hours, minutes, heartbeats, moments, photos,
    perMonth, bestMonth, bestCount: top, yearsTogether, nextAnniv, daysToAnniv, nextYears,
    startedThisYear: !!start && start > yearStart,
  }
}
