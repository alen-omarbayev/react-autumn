import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { deriveExpression } from '../lib/expression'
import { mmss } from '../lib/time'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'
import PetSvg from './Pet/PetSvg'
import { Bar } from './StatsBars'

/**
 * Renders a live copy of the pet into the Document Picture-in-Picture window
 * through a React portal. It shares the same Zustand stores, so it updates in
 * real time. Only CSS animations are used inside (they keep running even when
 * the main tab is in the background).
 */
export default function PipWindow() {
  const pip = useUiStore((s) => s.pip)
  if (!pip) return null
  return createPortal(<PipContent win={pip.win} />, pip.root)
}

function PipContent({ win }) {
  const pet = usePetStore((s) => s.pet)
  const pomo = usePetStore((s) => s.pomodoro)
  const ui = useUiStore()

  // activity inside the floating window counts as "being here"
  useEffect(() => {
    const mark = () => {
      const u = useUiStore.getState()
      u.markActivity(Date.now())
      if (u.idle) u.setIdle(false)
    }
    win.addEventListener('pointermove', mark)
    win.addEventListener('keydown', mark)
    return () => {
      win.removeEventListener('pointermove', mark)
      win.removeEventListener('keydown', mark)
    }
  }, [win])

  if (!pet) return <div className="pip-card">🥚 Waiting to be adopted…</div>
  if (pet.status === 'gone') return <div className="pip-card">📦 {pet.name} moved out. Come back to the tab.</div>

  const expression = deriveExpression(pet, ui)
  const remaining = pomo.running ? Math.max(0, (pomo.endsAt - ui.clock) / 1000) : pomo.remaining

  return (
    <div className={`pip-card ${ui.away ? 'is-away' : ''}`}>
      <div className="pip-top">
        <strong>{pet.name}</strong>
        <span className={`pip-status ${ui.away ? 'is-away' : ''}`}>{ui.away ? 'misses you' : ui.idle ? 'napping' : 'focusing'}</span>
      </div>
      <div className="pip-pet">
        <PetSvg stage={pet.stage} form={pet.form} expression={expression === 'offended' ? 'neutral' : expression} back={expression === 'offended'} />
      </div>
      <div className="pip-bars">
        {['hunger', 'mood', 'energy'].map((k) => (
          <div key={k} className="pip-bar">
            <span>{{ hunger: '🍙', mood: '💖', energy: '⚡' }[k]}</span>
            <Bar value={pet[k]} kind={k} animated={false} />
          </div>
        ))}
      </div>
      <div className="pip-foot">
        <span>
          {pomo.mode === 'work' ? '🍅' : '☕'} {mmss(remaining)}
          {!pomo.running && ' · paused'}
        </span>
        <button className="btn btn-primary btn-sm" onClick={() => window.focus()}>
          Back to work
        </button>
      </div>
    </div>
  )
}
