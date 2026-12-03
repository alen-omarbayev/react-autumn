import { humanDuration } from '../lib/time'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'
import Modal from './Modal'

const QUIPS = [
  { max: 5 * 60, lines: ['I counted every second.', 'I chewed on your cursor a little.', 'I stared at the door the whole time.'] },
  { max: 30 * 60, lines: ['I ate your homework.', 'I reorganized your tabs. Badly.', 'I wrote your name in the dust on the screen.'] },
  { max: 2 * 3600, lines: ['I wrote a sad poem about you.', 'I started talking to the scrollbar.', 'I ate your homework AND your snacks.'] },
  { max: Infinity, lines: ['I thought you moved to another browser.', 'I almost packed my bags.', 'I adopted a dust bunny. Its name is You 2.'] },
]

function quipFor(seconds) {
  const group = QUIPS.find((q) => seconds < q.max)
  return group.lines[Math.floor(seconds) % group.lines.length]
}

const LABELS = { hunger: '🍙 Hunger', mood: '💖 Mood', energy: '⚡ Energy' }

/** "You were gone 23 minutes. I ate your homework." */
export default function ReturnModal() {
  const info = useUiStore((s) => s.returnInfo)
  const close = useUiStore((s) => s.closeReturn)
  const name = usePetStore((s) => s.pet?.name)

  return (
    <Modal open={!!info} onClose={close} className="return-modal" labelledBy="return-title">
      {info && (
        <>
          <p className="return-eyebrow">{info.reopened ? 'Welcome back' : 'Oh. You’re back.'}</p>
          <h2 id="return-title" className="return-title">
            You were gone {humanDuration(info.seconds)}.
            <br />
            <span>{quipFor(info.seconds)}</span>
          </h2>
          <p className="muted">— {name}, who is now facing the wall on purpose</p>
          {info.before && info.after && (
            <ul className="delta-list">
              {Object.keys(LABELS).map((k) => {
                const d = Math.round(info.after[k] - info.before[k])
                return (
                  <li key={k}>
                    <span>{LABELS[k]}</span>
                    <strong className={d < 0 ? 'neg' : 'pos'}>{d > 0 ? `+${d}` : d}</strong>
                  </li>
                )
              })}
            </ul>
          )}
          <button className="btn btn-primary btn-wide" onClick={close} autoFocus>
            I’m sorry, I’m back to work 🥺
          </button>
        </>
      )}
    </Modal>
  )
}
