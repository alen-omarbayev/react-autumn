import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { FORMS, stageInfo } from '../../lib/constants'
import { anchors } from '../../lib/anchors'
import { bubbleText, deriveExpression } from '../../lib/expression'
import { play } from '../../lib/sound'
import { usePetStore } from '../../store/usePetStore'
import { useUiStore } from '../../store/useUiStore'
import PetSvg, { GEOM } from './PetSvg'

let heartId = 0

/** The pet in the middle of the screen: speech bubble, petting, shaking, flipping. */
export default function PetStage() {
  const pet = usePetStore((s) => s.pet)
  const pomodoro = usePetStore((s) => s.pomodoro)
  const ui = useUiStore()
  const expression = deriveExpression(pet, ui)
  const offended = expression === 'offended'
  const bubble = bubbleText(expression, pet, ui, pomodoro)
  const [hearts, setHearts] = useState([])
  const track = useRef({ x: null, y: 0, t: 0, dir: 0, reversals: [], dist: 0 })
  const stageRef = useRef(null)

  if (!pet) return null
  const g = GEOM[pet.stage] ?? GEOM.baby
  const label = pet.stage === 'adult' && pet.form ? `${FORMS[pet.form].emoji} ${FORMS[pet.form].label}` : stageInfo(pet.stage).label

  const spawnHeart = (clientX, clientY) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    const id = ++heartId
    const h = { id, x: clientX - rect.left, y: clientY - rect.top, emoji: ['💖', '💗', '💕', '♡'][id % 4] }
    setHearts((list) => [...list.slice(-10), h])
    setTimeout(() => setHearts((list) => list.filter((x) => x.id !== id)), 1300)
  }

  const onPointerMove = (e) => {
    const t = performance.now()
    const r = track.current
    if (r.x !== null) {
      const dx = e.clientX - r.x
      const dy = e.clientY - r.y
      const speed = Math.abs(dx) / Math.max(1, t - r.t) // px per ms
      if (speed > 1.1 && Math.abs(dx) > 6) {
        const dir = Math.sign(dx)
        if (r.dir && dir !== r.dir) r.reversals.push(t)
        r.dir = dir
      }
      r.reversals = r.reversals.filter((x) => t - x < 900)
      if (r.reversals.length >= 5) {
        r.reversals = []
        const u = useUiStore.getState()
        if (u.dizzyUntil < Date.now()) {
          u.dizzy()
          usePetStore.getState().nudge({ mood: -3 })
          play('dizzy')
        }
      } else if (speed < 1.1) {
        r.dist += Math.hypot(dx, dy)
        if (r.dist > 80) {
          r.dist = 0
          if (!offended && useUiStore.getState().dizzyUntil < Date.now()) {
            useUiStore.getState().purr()
            usePetStore.getState().nudge({ mood: 1.2 })
            spawnHeart(e.clientX, e.clientY)
            play('purr', { throttle: 1200 })
          }
        }
      }
    }
    r.x = e.clientX
    r.y = e.clientY
    r.t = t
  }

  const resetTrack = () => {
    track.current = { x: null, y: 0, t: 0, dir: 0, reversals: [], dist: 0 }
  }

  return (
    <section className={`card pet-stage pet-stage--${expression}`} aria-label="Your pet">
      <div className="bubble-slot">
        <AnimatePresence mode="wait">
          <motion.div
            key={bubble}
            className="bubble"
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.22 }}
          >
            {bubble}
          </motion.div>
        </AnimatePresence>
      </div>

      <div
        className="pet-arena"
        ref={stageRef}
        onPointerMove={onPointerMove}
        onPointerLeave={resetTrack}
        onPointerUp={resetTrack}
        title="Stroke me gently… or shake me (please don’t)"
      >
        <div className="pet-glow" />
        <motion.div
          key={`${pet.stage}-${pet.form}`}
          className="pet-perspective"
          initial={{ scale: 0.4, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        >
          <motion.div
            className="pet-flip"
            animate={{ rotateY: offended ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 110, damping: 13 }}
          >
            <div className="pet-side pet-side--front">
              <PetSvg stage={pet.stage} form={pet.form} expression={offended ? 'neutral' : expression} />
              <span
                className="mouth-anchor"
                ref={(el) => {
                  anchors.mouth = el
                }}
                style={{ top: `${((g.faceY + g.mouthDy) / 200) * 100}%` }}
              />
            </div>
            <div className="pet-side pet-side--back">
              <PetSvg stage={pet.stage} form={pet.form} back />
            </div>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {hearts.map((h) => (
            <motion.span
              key={h.id}
              className="heart"
              style={{ left: h.x, top: h.y }}
              initial={{ opacity: 0, scale: 0.4, y: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.4, 1.1, 0.9], y: -90, x: (h.id % 2 ? 1 : -1) * 18 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            >
              {h.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <div className="pet-nameplate">
        <h2>{pet.name}</h2>
        <span className="chip">{label}</span>
      </div>
    </section>
  )
}
