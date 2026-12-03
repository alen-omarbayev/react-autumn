import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { play } from '../lib/sound'
import { mmss } from '../lib/time'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

const R = 74
const C = 2 * Math.PI * R

export default function Pomodoro() {
  const pomo = usePetStore((s) => s.pomodoro)
  const workMin = usePetStore((s) => s.settings.workMin)
  const breakMin = usePetStore((s) => s.settings.breakMin)
  const total = usePetStore((s) => s.stats.pomodoros)
  const clock = useUiStore((s) => s.clock)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ work: workMin, brk: breakMin })

  const store = usePetStore.getState()
  const remaining = pomo.running ? Math.max(0, (pomo.endsAt - clock) / 1000) : pomo.remaining
  const length = (pomo.mode === 'work' ? workMin : breakMin) * 60
  const progress = Math.min(1, Math.max(0, 1 - remaining / length))
  const isWork = pomo.mode === 'work'

  const saveDurations = (e) => {
    e.preventDefault()
    const w = Math.min(120, Math.max(1, Math.round(Number(draft.work) || 25)))
    const b = Math.min(60, Math.max(1, Math.round(Number(draft.brk) || 5)))
    store.setDurations(w, b)
    setEditing(false)
  }

  return (
    <section className={`card pomodoro pomodoro--${pomo.mode}`} aria-label="Pomodoro timer">
      <header className="card-head">
        <h3>Pomodoro</h3>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setDraft({ work: workMin, brk: breakMin })
            setEditing((v) => !v)
          }}
          aria-expanded={editing}
        >
          ⚙︎ {workMin}/{breakMin}
        </button>
      </header>

      <AnimatePresence initial={false}>
        {editing && (
          <motion.form
            className="pomo-settings"
            onSubmit={saveDurations}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <label>
              Focus (min)
              <input type="number" min="1" max="120" value={draft.work} onChange={(e) => setDraft({ ...draft, work: e.target.value })} />
            </label>
            <label>
              Break (min)
              <input type="number" min="1" max="60" value={draft.brk} onChange={(e) => setDraft({ ...draft, brk: e.target.value })} />
            </label>
            <button className="btn btn-primary btn-sm" type="submit">
              Save
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="pomo-tabs" role="tablist">
        {['work', 'break'].map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={pomo.mode === m}
            className={`pomo-tab ${pomo.mode === m ? 'is-active' : ''}`}
            onClick={() => !pomo.running && store.pomoSetMode(m)}
            disabled={pomo.running && pomo.mode !== m}
          >
            {m === 'work' ? '🍅 Focus' : '☕ Break'}
          </button>
        ))}
      </div>

      <div className="pomo-ring">
        <svg viewBox="0 0 180 180" aria-hidden>
          <circle cx="90" cy="90" r={R} className="pomo-ring-bg" />
          <circle
            cx="90"
            cy="90"
            r={R}
            className="pomo-ring-fg"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            transform="rotate(-90 90 90)"
          />
        </svg>
        <div className="pomo-time">
          <strong>{mmss(remaining)}</strong>
          <span>{isWork ? (pomo.running ? 'focusing' : 'ready') : pomo.running ? 'resting' : 'break'}</span>
        </div>
      </div>

      <div className="pomo-controls">
        {pomo.running ? (
          <button className="btn btn-primary" onClick={() => store.pomoPause()}>
            Pause
          </button>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => {
              play('click')
              store.pomoStart()
            }}
          >
            {remaining < length ? 'Resume' : 'Start'}
          </button>
        )}
        <button className="btn btn-ghost" onClick={() => store.pomoReset()} title="Reset">
          ↺
        </button>
        <button
          className="btn btn-ghost"
          title="Skip to next phase (no reward)"
          onClick={() => store.pomoSetMode(isWork ? 'break' : 'work')}
        >
          ⏭
        </button>
      </div>
      <p className="muted pomo-foot">
        Finish a focus round for a dance party and +60 XP · {total} 🍅 total
      </p>
    </section>
  )
}
