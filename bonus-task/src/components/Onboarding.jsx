import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { play } from '../lib/sound'
import { usePetStore } from '../store/usePetStore'
import PetSvg from './Pet/PetSvg'

const SUGGESTIONS = ['Mochi', 'Pixel', 'Bean', 'Noodle', 'Biscuit', 'Tofu']

/** First launch: name the egg, watch it crack and wake up. */
export default function Onboarding() {
  const adopt = usePetStore((s) => s.adopt)
  const hasMemorials = usePetStore((s) => s.memorials.length > 0)
  const [name, setName] = useState('')
  const [hatching, setHatching] = useState(false)

  const cracks = Math.min(3, Math.ceil(name.trim().length / 2))

  const submit = (e) => {
    e.preventDefault()
    if (!name.trim() || hatching) return
    setHatching(true)
    play('evolve')
    setTimeout(() => adopt(name), 2200)
  }

  return (
    <div className="onboarding">
      <motion.div className="onboarding-card card" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <p className="eyebrow">{hasMemorials ? 'A fresh start' : 'Welcome to Tabby'}</p>
        <h1>
          {hasMemorials ? 'A new egg appeared' : 'An egg appeared'} <br /> in your tab.
        </h1>

        <div className="onboarding-egg">
          <motion.div
            initial={{ y: -260, rotate: -20 }}
            animate={
              hatching
                ? { y: [0, -40, 0, -20, 0], rotate: [0, -12, 12, -8, 8, 0], scale: [1, 1.08, 0.95, 1.1, 1] }
                : { y: 0, rotate: [0, -5, 5, -3, 0] }
            }
            transition={
              hatching
                ? { duration: 1.4, ease: 'easeInOut' }
                : { y: { type: 'spring', stiffness: 120, damping: 10 }, rotate: { duration: 1.6, repeat: Infinity, repeatDelay: 1.4 } }
            }
          >
            <PetSvg stage="egg" expression={hatching ? 'excited' : cracks ? 'happy' : 'sleeping'} cracks={hatching ? 3 : cracks} />
          </motion.div>
          <AnimatePresence>
            {hatching && (
              <motion.div className="sparkles" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: [0, 1, 0], scale: 1.6 }} transition={{ duration: 1.6, delay: 0.6 }}>
                ✨ 💫 ✨
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="onboarding-lead">
          It’s a <strong>focus pet</strong>. It grows while you work in this tab, gets sad when you wander off to
          procrastinate, and eats the words you type.
        </p>

        <ul className="onboarding-rules">
          <li>🌱 <span>Stay focused → it grows</span></li>
          <li>✍️ <span>Type → you feed it</span></li>
          <li>🚪 <span>Leave the tab → it sulks</span></li>
        </ul>

        <form className="onboarding-form" onSubmit={submit}>
          <label htmlFor="pet-name">What will you call it?</label>
          <div className="onboarding-row">
            <input
              id="pet-name"
              value={name}
              maxLength={16}
              autoFocus
              autoComplete="off"
              placeholder="e.g. Mochi"
              onChange={(e) => setName(e.target.value)}
              disabled={hatching}
            />
            <button className="btn btn-primary" type="submit" disabled={!name.trim() || hatching}>
              {hatching ? 'Hatching…' : 'Adopt 🥚'}
            </button>
          </div>
          <div className="name-suggestions">
            {SUGGESTIONS.map((s) => (
              <button type="button" key={s} className="chip chip--btn" onClick={() => setName(s)} disabled={hatching}>
                {s}
              </button>
            ))}
          </div>
        </form>
      </motion.div>
    </div>
  )
}
