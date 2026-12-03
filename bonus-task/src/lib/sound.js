import { usePetStore } from '../store/usePetStore'

// Tiny synthesized sound effects (Web Audio API) — no audio files needed.
let ctx = null
const lastPlayed = {}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, dur, { type = 'sine', gain = 0.06, slideTo, delay = 0 } = {}) {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime + delay
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g).connect(ac.destination)
  osc.start(t)
  osc.stop(t + dur + 0.02)
}

const SOUNDS = {
  pop: () => tone(660 + Math.random() * 240, 0.07, { type: 'triangle', gain: 0.025 }),
  chirp: () => {
    tone(880, 0.09, { slideTo: 1320 })
    tone(1320, 0.1, { slideTo: 1760, delay: 0.09 })
  },
  purr: () => {
    for (let i = 0; i < 6; i++) tone(70 + (i % 2) * 8, 0.08, { type: 'sawtooth', gain: 0.018, delay: i * 0.07 })
  },
  dizzy: () => tone(900, 0.6, { type: 'sine', slideTo: 200, gain: 0.05 }),
  huff: () => {
    tone(320, 0.12, { type: 'square', gain: 0.03, slideTo: 220 })
    tone(260, 0.18, { type: 'square', gain: 0.03, slideTo: 160, delay: 0.14 })
  },
  sad: () => {
    tone(523, 0.3, { gain: 0.05 })
    tone(440, 0.3, { gain: 0.05, delay: 0.3 })
    tone(349, 0.6, { gain: 0.05, delay: 0.6 })
  },
  celebrate: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.16, { type: 'triangle', gain: 0.06, delay: i * 0.11 })),
  evolve: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.25, { type: 'sine', gain: 0.06, delay: i * 0.14 })),
  yawn: () => tone(500, 0.9, { slideTo: 260, gain: 0.04 }),
  click: () => tone(1200, 0.04, { type: 'triangle', gain: 0.03 }),
}

export function play(name, { throttle = 0 } = {}) {
  if (usePetStore.getState().settings.muted) return
  const now = performance.now()
  if (throttle && now - (lastPlayed[name] ?? 0) < throttle) return
  lastPlayed[name] = now
  try {
    SOUNDS[name]?.()
  } catch {
    // audio is optional — ignore failures
  }
}
