import { motion } from 'framer-motion'
import { FORMS, nextStageInfo, stageInfo } from '../lib/constants'
import { shortDuration } from '../lib/time'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

const BARS = [
  { key: 'hunger', label: 'Hunger', icon: '🍙', hint: 'Type in the Work Zone to feed' },
  { key: 'mood', label: 'Mood', icon: '💖', hint: 'Stay on the tab, pet me' },
  { key: 'energy', label: 'Energy', icon: '⚡', hint: 'Recovers while I nap' },
]

export function Bar({ value, kind, animated = true }) {
  const v = Math.max(0, Math.min(100, value))
  const cls = `bar-fill bar-fill--${kind} ${v < 25 ? 'is-low' : ''}`
  return (
    <div className="bar-track">
      {animated ? (
        <motion.div className={cls} initial={false} animate={{ width: `${v}%` }} transition={{ type: 'spring', stiffness: 70, damping: 16 }} />
      ) : (
        <div className={cls} style={{ width: `${v}%` }} />
      )}
    </div>
  )
}

export default function StatsBars() {
  const pet = usePetStore((s) => s.pet)
  const clock = useUiStore((s) => s.clock)
  if (!pet) return null

  const stage = stageInfo(pet.stage)
  const next = nextStageInfo(pet.stage)
  const xp = Math.floor(pet.xp)
  const xpPct = next ? ((pet.xp - stage.minXp) / (next.minXp - stage.minXp)) * 100 : 100

  return (
    <section className="card stats-card" aria-label="Pet stats">
      <header className="card-head">
        <h3>Vitals</h3>
        <span className="muted">Age {shortDuration((clock - pet.born) / 1000)}</span>
      </header>

      <ul className="bars">
        {BARS.map((b) => (
          <li key={b.key} title={b.hint}>
            <div className="bar-label">
              <span>
                <span className="bar-icon" aria-hidden>{b.icon}</span> {b.label}
              </span>
              <strong>{Math.round(pet[b.key])}</strong>
            </div>
            <Bar value={pet[b.key]} kind={b.key} />
          </li>
        ))}
        <li>
          <div className="bar-label">
            <span>
              <span className="bar-icon" aria-hidden>✨</span> XP
            </span>
            <strong>{xp}</strong>
          </div>
          <Bar value={xpPct} kind="xp" />
          <p className="bar-note">
            {next
              ? `${Math.ceil(next.minXp - pet.xp)} XP until ${next.id === 'adult' ? 'adulthood' : next.label}`
              : pet.form
                ? `Fully grown ${FORMS[pet.form].emoji} ${FORMS[pet.form].label}`
                : 'Fully grown'}
          </p>
        </li>
      </ul>
    </section>
  )
}
