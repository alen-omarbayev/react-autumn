import { EXCITED_WPM } from './constants'

/** happy → neutral → sad → crying, from hunger + mood. */
export function moodLevel(pet) {
  if (!pet) return 'happy'
  const score = pet.mood * 0.6 + pet.hunger * 0.4
  if (score >= 62) return 'happy'
  if (score >= 38) return 'neutral'
  if (score >= 16) return 'sad'
  return 'crying'
}

const LEVELS = ['happy', 'neutral', 'sad', 'crying']
export function worseLevel(level, steps) {
  return LEVELS[Math.min(LEVELS.length - 1, LEVELS.indexOf(level) + steps)]
}

export const LEVEL_EMOJI = { happy: '😊', neutral: '🙂', sad: '😟', crying: '😭' }

/** The single expression the pet shows right now (highest priority wins). */
export function deriveExpression(pet, ui, now = ui.clock) {
  if (!pet) return 'happy'
  if (ui.offendedUntil > now) return 'offended'
  if (ui.dizzyUntil > now) return 'dizzy'
  if (ui.celebrateUntil > now) return 'celebrating'
  if (ui.away) {
    const level = moodLevel(pet)
    return level === 'crying' ? 'crying' : 'sad'
  }
  if (ui.idle) return 'sleeping'
  if (ui.yawnUntil > now) return 'yawning'
  if (ui.purrUntil > now) return 'purring'
  if (ui.eatUntil > now) return 'eating'
  if (ui.wpm >= EXCITED_WPM) return 'excited'
  if (pet.energy < 8) return 'tired'
  return moodLevel(pet)
}

const HAPPY_LINES = [
  'Let’s get stuff done! ✨',
  'I like it when you’re here ♡',
  'Type something — I’m snacky ✍️',
  'Every focused minute makes me grow 🌱',
  'Stroke me with your cursor, I dare you',
  'This tab is my favourite tab.',
]

export function bubbleText(expression, pet, ui, pomodoro) {
  if (!pet) return ''
  switch (expression) {
    case 'offended':
      return 'Hmph. 😤'
    case 'dizzy':
      return 'woooah… the room is spinning 💫'
    case 'celebrating':
      return 'WE DID IT!! 🍅🎉'
    case 'sleeping':
      return 'zzz… (wiggle the mouse to wake me)'
    case 'yawning':
      return 'It’s really late… let’s go to sleep? 🌙'
    case 'purring':
      return 'purrrrr ♡'
    case 'eating':
      return 'nom nom nom'
    case 'excited':
      return 'SO FAST!! ⚡ bonus XP!'
    case 'tired':
      return 'so… sleepy… (take a break?)'
    case 'sad':
      return ui.away ? 'Where did you go… 🥺' : 'Pay attention to me… 🥺'
    case 'crying':
      return 'Don’t leave me again… 😭'
    default:
      break
  }
  if (ui.night) return 'It’s past 2 AM… shall we sleep soon? 🌙'
  if (pet.hunger < 25) return 'I’m hungry… feed me some words? 🍙'
  if (pet.stage === 'egg') return '*wiggle wiggle* (focus to hatch me!)'
  if (pomodoro?.running && pomodoro.mode === 'work') return 'Focus mode on 🍅 I’m cheering for you!'
  if (pomodoro?.running && pomodoro.mode === 'break') return 'Break time! Stretch with me 🙆'
  if (expression === 'neutral') return 'I’m okay. Could be better.'
  return HAPPY_LINES[Math.floor(ui.clock / 12000) % HAPPY_LINES.length]
}
