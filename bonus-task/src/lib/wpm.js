// Real-time typing speed. Keystroke timestamps are kept in a module-level
// buffer (not in React state) so typing never causes extra renders.
const WINDOW_MS = 8000
const STOPPED_MS = 2500
const keys = []

export function recordKeys(n, now = Date.now()) {
  for (let i = 0; i < n; i++) keys.push(now)
  prune(now)
}

function prune(now) {
  while (keys.length && keys[0] < now - WINDOW_MS) keys.shift()
}

/** Words per minute, using the standard "5 characters = 1 word". */
export function currentWpm(now = Date.now()) {
  prune(now)
  if (keys.length < 3) return 0
  if (now - keys[keys.length - 1] > STOPPED_MS) return 0
  const span = Math.max(3000, now - keys[0])
  return Math.round(keys.length / 5 / (span / 60000))
}
