export function dateKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** "23 minutes", "1 hour 5 minutes", "45 seconds" */
export function humanDuration(seconds) {
  const s = Math.max(0, Math.round(seconds))
  if (s < 60) return `${s} second${s === 1 ? '' : 's'}`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'}`
  const h = Math.floor(m / 60)
  const rm = m % 60
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'}${rm ? ` ${rm} min` : ''}`
  const d = Math.floor(h / 24)
  const rh = h % 24
  return `${d} day${d === 1 ? '' : 's'}${rh ? ` ${rh} h` : ''}`
}

/** Compact: "2d 4h", "3h 12m", "35m", "12s" */
export function shortDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds))
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (d) return `${d}d ${h}h`
  if (h) return `${h}h ${m}m`
  if (m) return `${m}m`
  return `${s}s`
}

export function mmss(seconds) {
  const s = Math.max(0, Math.ceil(seconds))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function lastNDays(n, now = new Date()) {
  const days = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    days.push(d)
  }
  return days
}

export function computeStreak(daily, now = new Date()) {
  const has = (d) => (daily[dateKey(d)] ?? 0) >= 60
  const d = new Date(now)
  if (!has(d)) d.setDate(d.getDate() - 1) // today not started yet — streak can still be alive
  let streak = 0
  while (has(d)) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}
