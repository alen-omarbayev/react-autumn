// All game-balance numbers live here so they are easy to tweak.

export const STAGES = [
  { id: 'egg', label: 'Egg', minXp: 0 },
  { id: 'baby', label: 'Baby', minXp: 30 },
  { id: 'teen', label: 'Teen', minXp: 400 },
  { id: 'adult', label: 'Adult', minXp: 1500 },
]
export const STAGE_ORDER = STAGES.map((s) => s.id)

export function stageForXp(xp) {
  let stage = STAGES[0]
  for (const s of STAGES) if (xp >= s.minXp) stage = s
  return stage.id
}

export function stageInfo(id) {
  return STAGES.find((s) => s.id === id) ?? STAGES[0]
}

export function nextStageInfo(id) {
  const i = STAGE_ORDER.indexOf(id)
  return STAGES[i + 1] ?? null
}

export const FORMS = {
  owl: {
    label: 'Night Owl',
    emoji: '🦉',
    blurb: 'Does their best thinking after midnight.',
  },
  sprinter: {
    label: 'Sprinter',
    emoji: '⚡',
    blurb: 'Types like the keyboard owes them money.',
  },
  steady: {
    label: 'Steady Worker',
    emoji: '🌱',
    blurb: 'Long, calm, consistent sessions. Grows like a tree.',
  },
}

// Scores used to decide the adult form. The biggest score wins.
export function formScores(life) {
  const focus = Math.max(1, life.focusSeconds)
  const nightRatio = life.nightSeconds / focus
  const avgWpm = life.wpmCount ? life.wpmSum / life.wpmCount : 0
  return {
    owl: Math.min(1.5, nightRatio / 0.25),
    sprinter: Math.min(1.5, Math.max(avgWpm / 55, life.maxWpm / 95)),
    steady: Math.min(1.5, life.longestSession / (25 * 60)),
  }
}

export function decideForm(life) {
  const scores = formScores(life)
  let best = 'steady'
  for (const k of ['owl', 'sprinter']) if (scores[k] > scores[best]) best = k
  return best
}

// Color palettes for every stage / adult form.
const INK = '#4a3446'
export const PALETTES = {
  egg: { body: '#fff1dc', belly: '#ffe2b8', accent: '#ffc38a', accent2: '#ffb59a', cheek: '#ffa69e', ink: INK, glow: '#ffe7c7' },
  baby: { body: '#ffc8dd', belly: '#ffe5ef', accent: '#ff9ebb', accent2: '#ffd6e5', cheek: '#ff7fa3', ink: INK, glow: '#ffe1ec' },
  teen: { body: '#b9dcff', belly: '#e3f1ff', accent: '#86b8f0', accent2: '#ffb3c8', cheek: '#ff97b5', ink: INK, glow: '#dcedff' },
  owl: { body: '#a493d9', belly: '#ddd3f5', accent: '#ffe08a', accent2: '#6f5fb0', cheek: '#ff9ecb', ink: '#3b2c55', glow: '#e3dbff' },
  sprinter: { body: '#ffa98c', belly: '#ffe0d2', accent: '#ffd35c', accent2: '#ef476f', cheek: '#ff6f8f', ink: INK, glow: '#ffe3d6' },
  steady: { body: '#9fdcb8', belly: '#dcf5e4', accent: '#4fae7f', accent2: '#f4a261', cheek: '#ff9e9e', ink: '#34423a', glow: '#d9f4e3' },
}

export function paletteFor(stage, form) {
  if (stage === 'adult' && form) return PALETTES[form]
  return PALETTES[stage] ?? PALETTES.baby
}

// Stat change rates, per minute.
export const RATES = {
  focus: { hunger: -1.0, mood: 1.5, energy: -0.4, xp: 20 },
  sleep: { hunger: -0.4, mood: -0.1, energy: 3 },
  awayFast: { hunger: -1.0, mood: -1.5, energy: -0.3 },
  awaySlow: { hunger: -0.05, mood: -0.06, energy: 0.2 },
}
// The first 30 minutes away hurt the most; after that the pet sulks/sleeps.
export const AWAY_FAST_WINDOW = 30 * 60

export function awayDecay(startSec, dt) {
  const fast = Math.max(0, Math.min(dt, AWAY_FAST_WINDOW - startSec))
  const slow = dt - fast
  const out = {}
  for (const k of ['hunger', 'mood', 'energy']) {
    out[k] = (RATES.awayFast[k] * fast + RATES.awaySlow[k] * slow) / 60
  }
  return out
}

export const FEED_PER_CHAR = 0.06
export const IDLE_AFTER_MS = 2 * 60 * 1000
export const RETURN_MODAL_MIN_SEC = 30
export const NOTIFY_AFTER_MS = 10 * 60 * 1000
export const OFFENDED_MS = 4500
export const POMODORO_XP = 60
export const EXCITED_WPM = 60
export const BONUS_WPM = 40
export const TURBO_WPM = 70
