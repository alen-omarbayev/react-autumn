import { motion } from 'framer-motion'
import { FORMS, stageInfo } from '../lib/constants'
import { shortDuration } from '../lib/time'
import { usePetStore } from '../store/usePetStore'
import PetSvg from './Pet/PetSvg'

export function MemorialCard({ m, compact = false }) {
  const form = m.stage === 'adult' && m.form ? `${FORMS[m.form].emoji} ${FORMS[m.form].label}` : stageInfo(m.stage).label
  return (
    <article className={`memorial ${compact ? 'memorial--compact' : ''}`}>
      <div className="memorial-portrait">
        <PetSvg stage={m.stage} form={m.form} expression="happy" />
      </div>
      <div className="memorial-body">
        <h4>{m.name}</h4>
        <p className="muted">
          {form} · lived with you {shortDuration((m.goneAt - m.born) / 1000)}
        </p>
        <dl className="memorial-stats">
          <div>
            <dt>Focus</dt>
            <dd>{(m.focusSeconds / 3600).toFixed(1)} h</dd>
          </div>
          <div>
            <dt>Words fed</dt>
            <dd>{m.words}</dd>
          </div>
          <div>
            <dt>XP</dt>
            <dd>{m.xp}</dd>
          </div>
          <div>
            <dt>Pomodoros</dt>
            <dd>{m.pomodoros}</dd>
          </div>
        </dl>
      </div>
    </article>
  )
}

/** Neglect: the pet doesn't die — it moves out and leaves a note. */
export default function Farewell() {
  const pet = usePetStore((s) => s.pet)
  const memorial = usePetStore((s) => s.memorials.find((m) => m.id === s.pet?.id) ?? s.memorials[0])
  const hatchNew = usePetStore((s) => s.hatchNew)
  if (!pet || !memorial) return null

  return (
    <div className="farewell">
      <motion.div className="farewell-note" initial={{ rotate: -6, y: 40, opacity: 0 }} animate={{ rotate: -1.5, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 12 }}>
        <span className="tape" aria-hidden />
        <p>Dear human,</p>
        <p>
          I waited. I got hungry. I got lonely. I talked to the scrollbar for a while, but it’s not much of a listener.
        </p>
        <p>
          So I packed my things and moved to a tab where someone stays. Don’t worry, I’m not mad. Mostly.
        </p>
        <p>I left you a card so you remember the good times. 💌</p>
        <p className="signature">— {pet.name}</p>
      </motion.div>

      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="farewell-side">
        <p className="eyebrow">In loving memory of our time together</p>
        <MemorialCard m={memorial} />
        <button className="btn btn-primary btn-wide" onClick={hatchNew}>
          🥚 Hatch a new egg
        </button>
        <p className="muted small">Your stats and streaks stay. Be nicer to the next one.</p>
      </motion.div>
    </div>
  )
}
