import { useEffect } from 'react'
import { NOTIFY_AFTER_MS, paletteFor } from '../lib/constants'
import { LEVEL_EMOJI, moodLevel, worseLevel } from '../lib/expression'
import { drawFace, setFavicon } from '../lib/favicon'
import { humanDuration } from '../lib/time'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

let notifiedFor = 0

function awayTitle(ms) {
  if (ms < 2 * 60 * 1000) return '😢 where are you?..'
  if (ms < 5 * 60 * 1000) return '🍽️ I’m hungry'
  return '💔 fine, whatever'
}

/**
 * Keeps the pet visible from other tabs: a live canvas favicon that follows
 * its mood (and blinks while you're away), an escalating tab title, and a
 * browser notification after 10+ minutes away.
 */
export function useTabPresence() {
  const away = useUiStore((s) => s.away)
  const awayStart = useUiStore((s) => s.awayStart)
  const name = usePetStore((s) => s.pet?.name)
  const status = usePetStore((s) => s.pet?.status)
  const level = usePetStore((s) => moodLevel(s.pet))
  const stage = usePetStore((s) => s.pet?.stage)
  const form = usePetStore((s) => s.pet?.form)
  const notify = usePetStore((s) => s.settings.notify)

  useEffect(() => {
    const pal = paletteFor(stage ?? 'baby', form)
    const face = (lvl, blink = false) => drawFace({ level: lvl, body: pal.body, cheek: pal.cheek, ink: pal.ink, blink })

    if (!name) {
      document.title = '🥚 Tabby — adopt a focus pet'
      setFavicon(face('happy'))
      return
    }
    if (status === 'gone') {
      document.title = '📦 Tabby moved out'
      setFavicon(face('sad'))
      return
    }
    if (!away) {
      document.title = `${LEVEL_EMOJI[level]} ${name} · Tabby`
      setFavicon(face(level))
      return
    }

    let frame = 0
    const update = () => {
      const elapsed = Date.now() - awayStart
      const steps = elapsed < 2 * 60 * 1000 ? 1 : elapsed < 5 * 60 * 1000 ? 2 : 3
      const lvl = worseLevel(level, steps)
      document.title = awayTitle(elapsed)
      frame++
      setFavicon(face(lvl, frame % 3 === 0)) // blink every few seconds

      if (
        notify &&
        notifiedFor !== awayStart &&
        elapsed >= NOTIFY_AFTER_MS &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        notifiedFor = awayStart
        try {
          new Notification('Tabby misses you 🥺', {
            body: `${name} has been alone for ${humanDuration(elapsed / 1000)}…`,
            icon: face('crying'),
            tag: 'tabby-miss',
          })
        } catch {
          // some mobile browsers only allow notifications from a service worker
        }
      }
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [away, awayStart, level, name, status, stage, form, notify])
}
