import { AnimatePresence, motion } from 'framer-motion'
import { useUiStore } from '../store/useUiStore'

/** Letters that fly from the Work Zone caret into the pet's mouth. */
export default function FlyingLetters() {
  const letters = useUiStore((s) => s.letters)
  return (
    <div className="letters-layer" aria-hidden>
      <AnimatePresence>
        {letters.map((l) => {
          const peak = Math.min(l.from.y, l.to.y) - 70
          const midX = (l.from.x + l.to.x) / 2 + (l.id % 2 ? 30 : -30)
          return (
            <motion.span
              key={l.id}
              className="flying-letter"
              initial={{ x: l.from.x, y: l.from.y, scale: 1.2, opacity: 0, rotate: 0 }}
              animate={{
                x: [l.from.x, midX, l.to.x],
                y: [l.from.y, peak, l.to.y],
                scale: [1.2, 1, 0.3],
                opacity: [0, 1, 0.9],
                rotate: l.id % 2 ? 360 : -360,
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 0.65, ease: 'easeIn' }}
              onAnimationComplete={() => {
                const u = useUiStore.getState()
                u.removeLetter(l.id)
                u.eat()
              }}
            >
              {l.ch}
            </motion.span>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
