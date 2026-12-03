import { useState } from 'react'
import { useResolvedTheme } from '../hooks/useNightMode'
import { pipSupported, togglePip } from '../lib/pip'
import { play } from '../lib/sound'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

const THEME_NEXT = { auto: 'light', light: 'dark', dark: 'auto' }
const THEME_ICON = { auto: '🌗', light: '☀️', dark: '🌙' }

export default function Header() {
  const view = useUiStore((s) => s.view)
  const setView = useUiStore((s) => s.setView)
  const pip = useUiStore((s) => s.pip)
  const night = useUiStore((s) => s.night)
  const muted = usePetStore((s) => s.settings.muted)
  const theme = usePetStore((s) => s.settings.theme)
  const notify = usePetStore((s) => s.settings.notify)
  const setSetting = usePetStore((s) => s.setSetting)
  const resolved = useResolvedTheme()
  const [perm, setPerm] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'))

  const toggleNotify = async () => {
    if (perm === 'unsupported') return
    if (perm === 'default') {
      const p = await Notification.requestPermission()
      setPerm(p)
      setSetting('notify', p === 'granted')
      return
    }
    if (perm === 'granted') setSetting('notify', !notify)
  }

  const bellTitle =
    perm === 'denied'
      ? 'Notifications are blocked in your browser settings'
      : notify
        ? 'Notifications on — I’ll ping you if you leave me for 10+ min'
        : 'Turn on “Tabby misses you” notifications'

  return (
    <header className="topbar">
      <button className="brand" onClick={() => setView('home')} aria-label="Tabby home">
        <span className="brand-mark" aria-hidden>
          <svg viewBox="0 0 64 64">
            <circle cx="16" cy="16" r="8" fill="var(--pink)" stroke="var(--ink)" strokeWidth="3" />
            <circle cx="48" cy="16" r="8" fill="var(--pink)" stroke="var(--ink)" strokeWidth="3" />
            <circle cx="32" cy="36" r="24" fill="var(--pink)" stroke="var(--ink)" strokeWidth="3" />
            <path d="M20 34 Q24 28 28 34 M36 34 Q40 28 44 34" stroke="var(--ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M27 42 Q32 47 37 42" stroke="var(--ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
        </span>
        <span className="brand-name">Tabby</span>
        {night && <span className="chip chip--night">night mode</span>}
      </button>

      <nav className="nav-pills" aria-label="Pages">
        <button className={view === 'home' ? 'is-active' : ''} onClick={() => setView('home')}>
          🏡 Home
        </button>
        <button className={view === 'stats' ? 'is-active' : ''} onClick={() => setView('stats')}>
          📊 Stats
        </button>
      </nav>

      <div className="topbar-actions">
        {pipSupported ? (
          <button
            className={`btn btn-pip ${pip ? 'is-on' : ''}`}
            onClick={() => {
              play('chirp')
              togglePip()
            }}
            title="Open a small always-on-top window with Tabby"
          >
            {pip ? '📌 Bring Tabby back' : '🎒 Take Tabby with you'}
          </button>
        ) : (
          <span className="tooltip-wrap" tabIndex={0}>
            <span className="chip chip--muted">🎒 ?</span>
            <span className="tooltip" role="tooltip">
              The floating “Take Tabby with you” window needs the Document Picture-in-Picture API (Chrome or Edge 116+).
              Your browser doesn’t support it yet — but the favicon and tab title still keep Tabby visible!
            </span>
          </span>
        )}
        <button className="icon-btn" onClick={() => useUiStore.getState().setShareOpen(true)} title="Make a shareable pet card">
          📸
        </button>
        {perm !== 'unsupported' && (
          <button className={`icon-btn ${notify && perm === 'granted' ? 'is-on' : ''}`} onClick={toggleNotify} title={bellTitle} disabled={perm === 'denied'}>
            {notify && perm === 'granted' ? '🔔' : '🔕'}
          </button>
        )}
        <button className="icon-btn" onClick={() => setSetting('muted', !muted)} title={muted ? 'Unmute sounds' : 'Mute sounds'}>
          {muted ? '🔇' : '🔊'}
        </button>
        <button
          className="icon-btn"
          onClick={() => setSetting('theme', THEME_NEXT[theme])}
          title={`Theme: ${theme}${theme === 'auto' ? ` (dark after 2 AM, now ${resolved})` : ''}`}
        >
          {THEME_ICON[theme]}
        </button>
      </div>
    </header>
  )
}
