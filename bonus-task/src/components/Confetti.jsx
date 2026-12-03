import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { useUiStore } from '../store/useUiStore'

const COLORS = ['#ff9ebb', '#ffd35c', '#9fdcb8', '#a9d3ff', '#b9a7f2', '#ffb38a']

/** Falling confetti, shown when a pomodoro is completed. */
export default function Confetti() {
  const key = useUiStore((s) => s.confettiKey)
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (!key) return
    setActive(key)
    const t = setTimeout(() => setActive(0), 4200)
    return () => clearTimeout(t)
  }, [key])

  const pieces = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        drift: (Math.random() - 0.5) * 200,
        rotate: (Math.random() - 0.5) * 1080,
        delay: Math.random() * 0.6,
        duration: 2.4 + Math.random() * 1.6,
        color: COLORS[i % COLORS.length],
        w: 6 + Math.random() * 8,
        round: i % 3 === 0,
      })),
    // regenerate for every celebration
    [active],
  )

  if (!active) return null
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={`${active}-${p.id}`}
          style={{
            left: `${p.x}vw`,
            width: p.w,
            height: p.round ? p.w : p.w * 1.6,
            background: p.color,
            borderRadius: p.round ? '50%' : 3,
          }}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '105vh', x: p.drift, rotate: p.rotate, opacity: [1, 1, 0.8] }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}
