import { useEffect } from 'react'
import { IDLE_AFTER_MS, RETURN_MODAL_MIN_SEC } from '../lib/constants'
import { play } from '../lib/sound'
import { currentWpm } from '../lib/wpm'
import { pickStats, usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

/**
 * The heart of Tabby: watches whether you are focused, away or idle and
 * updates the pet's stats once per second.
 *
 * - Page Visibility API (visibilitychange) + window focus/blur → "away"
 * - no mouse/keyboard for 2 minutes → "idle" (the pet falls asleep)
 * - otherwise → "focus" (pet grows, XP, daily focus minutes)
 *
 * Time is always measured with timestamps, so throttled background timers
 * or a closed tab still produce correct results.
 */
export function useTabbyEngine() {
  useEffect(() => {
    const S = usePetStore
    const U = useUiStore
    let lastTick = Date.now()

    const handleEvent = (ev) => {
      if (!ev) return
      if (ev.type === 'evolve') {
        U.getState().showEvolution(ev)
        play('evolve')
      } else if (ev.type === 'gone') {
        U.getState().closeReturn()
        play('sad')
      }
    }

    // ---- 1. Offline time since the last visit ----
    {
      const s = S.getState()
      const now = Date.now()
      const gap = (now - s.lastSeen) / 1000
      if (s.pet?.status === 'alive' && gap >= RETURN_MODAL_MIN_SEC) {
        const before = pickStats(s.pet)
        s.applyAway(0, gap)
        handleEvent(S.getState().settle())
        const p = S.getState().pet
        if (p.status === 'alive') U.getState().showReturn({ seconds: gap, before, after: pickStats(p), reopened: true })
      }
      S.getState().touch(now)
    }

    const isAway = () => document.visibilityState === 'hidden' || (!document.hasFocus() && !U.getState().pipFocused)

    // ---- 2. The tick ----
    function tick() {
      const now = Date.now()
      let dt = (now - lastTick) / 1000
      lastTick = now
      const u = U.getState()
      const s = S.getState()
      u.setClock(now)
      if (dt <= 0) return

      if (s.pomodoro.running && now >= s.pomodoro.endsAt) {
        const wasWork = s.pomodoro.mode === 'work'
        S.getState().pomoComplete()
        if (wasWork) {
          U.getState().celebrate()
          play('celebrate')
          if (document.hidden && S.getState().settings.notify && window.Notification?.permission === 'granted') {
            new Notification('Pomodoro done! 🍅', { body: 'Come back — we are dancing!', tag: 'tabby-pomo' })
          }
        } else {
          play('chirp')
        }
      }

      const pet = S.getState().pet
      if (!pet || pet.status !== 'alive') {
        S.getState().touch(now)
        return
      }

      if (u.away) {
        const startSec = Math.max(0, (now - u.awayStart) / 1000 - dt)
        S.getState().applyAway(startSec, dt)
      } else {
        dt = Math.min(dt, 5) // never count a frozen tab as focus time
        const idle = now - u.lastActivity > IDLE_AFTER_MS
        if (idle !== u.idle) {
          u.setIdle(idle)
          if (idle) u.endSession()
        }
        const wpm = currentWpm(now)
        u.setWpm(wpm)
        if (idle) {
          S.getState().applySleep(dt)
        } else {
          u.addSession(dt)
          S.getState().applyFocus(dt, { wpm, hour: new Date(now).getHours(), sessionSec: U.getState().sessionSec })
        }
      }
      S.getState().touch(now)
      handleEvent(S.getState().settle())
    }

    // ---- 3. Presence: leaving / returning ----
    function updatePresence() {
      const away = isAway()
      const u = U.getState()
      if (away === u.away) return
      tick() // settle the time spent in the previous mode first
      const now = Date.now()
      if (away) {
        u.goAway(now, pickStats(S.getState().pet))
        return
      }
      const seconds = (now - u.awayStart) / 1000
      u.comeBack(now)
      const p = S.getState().pet
      if (p?.status === 'alive' && seconds >= RETURN_MODAL_MIN_SEC) {
        U.getState().showReturn({ seconds, before: u.awayBefore, after: pickStats(p) })
        play('huff')
      }
    }

    let blurTimer = null
    const onBlur = () => {
      clearTimeout(blurTimer)
      blurTimer = setTimeout(updatePresence, 200) // focus might be moving into our own PiP window
    }

    let lastMark = 0
    const onActivity = () => {
      const now = Date.now()
      if (now - lastMark < 400) return
      lastMark = now
      const u = U.getState()
      u.markActivity(now)
      if (u.idle) u.setIdle(false)
      if (u.away) updatePresence()
    }

    const activityEvents = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']
    document.addEventListener('visibilitychange', updatePresence)
    window.addEventListener('focus', updatePresence)
    window.addEventListener('blur', onBlur)
    window.addEventListener('tabby-presence', updatePresence)
    activityEvents.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    updatePresence()
    const id = setInterval(tick, 1000)

    return () => {
      clearInterval(id)
      clearTimeout(blurTimer)
      document.removeEventListener('visibilitychange', updatePresence)
      window.removeEventListener('focus', updatePresence)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('tabby-presence', updatePresence)
      activityEvents.forEach((e) => window.removeEventListener(e, onActivity))
    }
  }, [])
}
