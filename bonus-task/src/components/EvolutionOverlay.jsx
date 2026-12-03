import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { FORMS, stageInfo } from '../lib/constants'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'
import PetSvg from './Pet/PetSvg'

/** Old form shakes → white flash → new form pops in. */
export default function EvolutionOverlay() {
  const evo = useUiStore((s) => s.evolution)
  const close = useUiStore((s) => s.closeEvolution)
  const name = usePetStore((s) => s.pet?.name)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!evo) return
    setPhase(0)
    const t1 = setTimeout(() => setPhase(1), 1600)
    const t2 = setTimeout(() => setPhase(2), 2000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [evo])

  const to = evo?.to
  const hatch = evo?.from.stage === 'egg'
  const title = !to
    ? ''
    : to.stage === 'adult' && to.form
      ? `${name} became a ${FORMS[to.form].label}! ${FORMS[to.form].emoji}`
      : hatch
        ? `${name} hatched! 🐣`
        : `${name} grew into a ${stageInfo(to.stage).label}!`

  return (
    <AnimatePresence>
      {evo && (
        <motion.div className="evo-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="evo-rays" />
          <div className="evo-pet">
            {phase === 0 && (
              <motion.div animate={{ x: [0, -8, 8, -10, 10, -6, 6, 0], rotate: [0, -4, 4, -6, 6, 0] }} transition={{ duration: 0.6, repeat: 2 }}>
                <PetSvg stage={evo.from.stage} form={evo.from.form} expression="excited" />
              </motion.div>
            )}
            {phase >= 2 && (
              <motion.div initial={{ scale: 0.2, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 12 }}>
                <PetSvg stage={to.stage} form={to.form} expression="celebrating" />
              </motion.div>
            )}
            {hatch && phase >= 2 && (
              <>
                <motion.span className="shell shell--l" initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: -140, y: 120, rotate: -80, opacity: 0 }} transition={{ duration: 1.2 }} />
                <motion.span className="shell shell--r" initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: 140, y: 110, rotate: 80, opacity: 0 }} transition={{ duration: 1.2 }} />
              </>
            )}
          </div>
          <AnimatePresence>
            {phase === 1 && <motion.div className="evo-flash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />}
          </AnimatePresence>
          {phase >= 2 && (
            <motion.div className="evo-text" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
              <h2>{title}</h2>
              {to.stage === 'adult' && to.form && <p>{FORMS[to.form].blurb}</p>}
              {hatch && <p>Keep focusing and it will keep growing.</p>}
              <button className="btn btn-primary" onClick={close} autoFocus>
                Yay! 🎉
              </button>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
