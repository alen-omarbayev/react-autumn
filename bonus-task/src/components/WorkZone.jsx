import { useRef, useState } from 'react'
import { BONUS_WPM, TURBO_WPM } from '../lib/constants'
import { mouthPoint } from '../lib/anchors'
import { caretPoint } from '../lib/caret'
import { play } from '../lib/sound'
import { currentWpm, recordKeys } from '../lib/wpm'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

const countWords = (text) => (text.match(/\S+/g) ?? []).length

function insertedText(e) {
  const ne = e.nativeEvent
  const type = ne?.inputType ?? ''
  if (!type.startsWith('insert') || type === 'insertFromPaste' || type === 'insertFromDrop') return ''
  if (type === 'insertLineBreak' || type === 'insertParagraph') return '\n'
  if (type === 'insertCompositionText') return (ne.data ?? '').slice(-1)
  return ne.data ?? ''
}

/** A notes editor. Typing feeds the pet; letters fly from the caret into its mouth. */
export default function WorkZone() {
  const notes = usePetStore((s) => s.notes)
  const wpm = useUiStore((s) => s.wpm)
  const ref = useRef(null)
  const [armed, setArmed] = useState(false)

  const onChange = (e) => {
    const value = e.target.value
    const inserted = insertedText(e)
    const store = usePetStore.getState()
    const before = countWords(store.notes)
    const after = countWords(value)
    store.setNotes(value)
    if (!inserted) return

    if (after > before) store.addWords(after - before)
    store.feed(inserted.length)
    recordKeys(inserted.length)
    useUiStore.getState().setWpm(currentWpm())

    const ch = inserted.trim()
    if (ch) {
      const to = mouthPoint()
      if (to && ref.current) {
        useUiStore.getState().addLetter(ch.slice(-1), caretPoint(ref.current), to)
      }
      play('pop', { throttle: 90 })
    }
  }

  const download = () => {
    const blob = new Blob([notes], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `tabby-notes-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const tier = wpm >= TURBO_WPM ? 'turbo' : wpm >= BONUS_WPM ? 'bonus' : wpm > 0 ? 'typing' : 'idle'
  const tierText = {
    turbo: '🔥 Turbo! ×3 XP',
    bonus: '✨ Nice pace! ×2 XP',
    typing: '✍️ feeding…',
    idle: 'Start typing to feed me',
  }[tier]

  return (
    <section className="card workzone" aria-label="Work Zone">
      <header className="card-head">
        <h3>Work Zone</h3>
        <div className="workzone-actions">
          <button className="btn btn-ghost btn-sm" onClick={download} disabled={!notes} title="Download notes as .txt">
            ⬇︎ .txt
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (armed) {
                usePetStore.getState().setNotes('')
                setArmed(false)
              } else {
                setArmed(true)
                setTimeout(() => setArmed(false), 2500)
              }
            }}
            disabled={!notes}
          >
            {armed ? 'Sure? Click again' : 'Clear'}
          </button>
        </div>
      </header>

      <textarea
        ref={ref}
        className="workzone-editor"
        value={notes}
        onChange={onChange}
        placeholder="Write your notes, plans, essay, or just a list of snacks… Every letter feeds your pet 🍙"
        spellCheck
      />

      <footer className="wpm-row">
        <div className={`wpm-meter wpm-meter--${tier}`}>
          <div className="wpm-value">
            <strong>{wpm}</strong> <span>WPM</span>
          </div>
          <div className="wpm-track">
            <div className="wpm-fill" style={{ width: `${Math.min(100, (wpm / 100) * 100)}%` }} />
            <span className="wpm-mark" style={{ left: `${BONUS_WPM}%` }} />
            <span className="wpm-mark" style={{ left: `${TURBO_WPM}%` }} />
          </div>
        </div>
        <span className={`wpm-tier wpm-tier--${tier}`}>{tierText}</span>
        <span className="muted">{countWords(notes)} words</span>
      </footer>
    </section>
  )
}
