import { useEffect } from 'react'
import { play } from '../lib/sound'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'

const isNightHour = (h) => h >= 2 && h < 6

/** Returns the theme actually in use: 'light' | 'dark'. */
export function useResolvedTheme() {
  const theme = usePetStore((s) => s.settings.theme)
  const night = useUiStore((s) => s.night)
  return theme === 'auto' ? (night ? 'dark' : 'light') : theme
}

/**
 * Night mode: between 2:00 and 6:00 the UI turns dark and the pet yawns
 * every now and then, suggesting you go to sleep.
 */
export function useNightMode() {
  const night = useUiStore((s) => s.night)
  const away = useUiStore((s) => s.away)
  const alive = usePetStore((s) => s.pet?.status === 'alive')
  const theme = useResolvedTheme()

  useEffect(() => {
    const check = () => useUiStore.getState().setNight(isNightHour(new Date().getHours()))
    check()
    const id = setInterval(check, 30_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1d1a2c' : '#fdf3ea')
    const pip = useUiStore.getState().pip
    if (pip) pip.win.document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (!night || away || !alive) return
    const yawn = () => {
      const u = useUiStore.getState()
      if (u.idle) return
      u.yawn()
      play('yawn')
    }
    const first = setTimeout(yawn, 3000)
    const id = setInterval(yawn, 22_000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [night, away, alive])
}
