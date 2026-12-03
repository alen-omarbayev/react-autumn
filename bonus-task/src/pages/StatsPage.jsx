import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { MemorialCard } from '../components/Farewell'
import { useResolvedTheme } from '../hooks/useNightMode'
import { FORMS, formScores } from '../lib/constants'
import { computeStreak, dateKey, lastNDays, shortDuration } from '../lib/time'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

// SVG presentation attributes can't read CSS variables, so the chart gets real colors.
const CHART = {
  light: { bar: '#f5b8cf', today: '#ff7fa3', grid: '#f1e3d8', text: '#8a7385', cursor: 'rgba(255,158,187,0.12)' },
  dark: { bar: '#6d5a99', today: '#c9a7ff', grid: '#3a3456', text: '#a99fc4', cursor: 'rgba(201,167,255,0.10)' },
}

function ChartTip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="chart-tip">
      <strong>{d.minutes} min</strong>
      <span>{d.full}</span>
    </div>
  )
}

function Kpi({ icon, label, value, hint }) {
  return (
    <div className="kpi">
      <span className="kpi-icon" aria-hidden>{icon}</span>
      <span className="kpi-value">{value}</span>
      <span className="kpi-label">{label}</span>
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  )
}

export default function StatsPage() {
  const stats = usePetStore((s) => s.stats)
  const pet = usePetStore((s) => s.pet)
  const memorials = usePetStore((s) => s.memorials)
  const theme = useResolvedTheme()
  const colors = CHART[theme]
  useUiStore((s) => Math.floor(s.clock / 30000)) // refresh every 30s

  const todayKey = dateKey()
  const data = lastNDays(7).map((d) => {
    const key = dateKey(d)
    return {
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      full: d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
      minutes: Math.round((stats.daily[key] ?? 0) / 60),
      isToday: key === todayKey,
    }
  })
  const weekTotal = data.reduce((sum, d) => sum + d.minutes, 0)
  const streak = computeStreak(stats.daily)
  const today = Math.round((stats.daily[todayKey] ?? 0) / 60)
  const scores = pet ? formScores(pet.life) : null

  return (
    <div className="stats-page">
      <div className="stats-head">
        <div>
          <p className="eyebrow">Your focus, in numbers</p>
          <h1>Statistics</h1>
        </div>
        {pet && (
          <button className="btn btn-primary" onClick={() => useUiStore.getState().setShareOpen(true)}>
            📸 Make {pet.name}’s card
          </button>
        )}
      </div>

      <div className="kpi-grid">
        <Kpi icon="⏱️" label="Focus today" value={`${today} min`} />
        <Kpi icon="🔥" label="Current streak" value={`${streak} day${streak === 1 ? '' : 's'}`} hint="1+ focused minute a day" />
        <Kpi icon="✍️" label="Total words typed" value={stats.totalWords.toLocaleString()} />
        <Kpi icon="🏔️" label="Longest session" value={shortDuration(stats.longestSession)} />
        <Kpi icon="🍅" label="Pomodoros" value={stats.pomodoros} />
        <Kpi icon="⚡" label="Best WPM" value={stats.maxWpm} />
      </div>

      <section className="card chart-card">
        <header className="card-head">
          <h3>Daily focus · last 7 days</h3>
          <span className="muted">{weekTotal} min this week</span>
        </header>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={colors.grid} strokeDasharray="4 6" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: colors.text, fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} tick={{ fill: colors.text, fontSize: 12 }} width={44} />
              <Tooltip cursor={{ fill: colors.cursor, radius: 12 }} content={<ChartTip />} />
              <Bar dataKey="minutes" radius={[12, 12, 4, 4]} maxBarSize={44}>
                {data.map((d) => (
                  <Cell key={d.full} fill={d.isToday ? colors.today : colors.bar} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {pet && pet.status === 'alive' && (
        <section className="card forecast-card">
          <header className="card-head">
            <h3>{pet.stage === 'adult' ? 'Adult form' : 'Evolution forecast'}</h3>
            <span className="muted">How {pet.name} might grow up</span>
          </header>
          {pet.stage === 'adult' && pet.form ? (
            <p className="forecast-final">
              {FORMS[pet.form].emoji} <strong>{FORMS[pet.form].label}</strong> — {FORMS[pet.form].blurb}
            </p>
          ) : (
            <ul className="forecast">
              {Object.entries(FORMS).map(([id, f]) => (
                <li key={id}>
                  <span className="forecast-name">
                    {f.emoji} {f.label}
                  </span>
                  <div className="bar-track">
                    <div className={`bar-fill bar-fill--form-${id}`} style={{ width: `${Math.min(100, (scores[id] / 1.5) * 100)}%` }} />
                  </div>
                  <span className="forecast-hint muted">
                    {id === 'owl' && 'work after midnight'}
                    {id === 'sprinter' && 'type fast (55+ WPM)'}
                    {id === 'steady' && 'long sessions (25+ min)'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="memorials-section">
        <h3>Former roommates</h3>
        {memorials.length ? (
          <div className="memorial-grid">
            {memorials.map((m) => (
              <MemorialCard key={m.id} m={m} compact />
            ))}
          </div>
        ) : (
          <p className="muted">Nobody has moved out yet. Keep it that way 💛</p>
        )}
      </section>
    </div>
  )
}
