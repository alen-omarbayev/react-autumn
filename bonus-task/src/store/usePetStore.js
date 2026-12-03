import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  FEED_PER_CHAR,
  POMODORO_XP,
  RATES,
  STAGE_ORDER,
  awayDecay,
  decideForm,
  stageForXp,
} from '../lib/constants'
import { dateKey } from '../lib/time'

// Persistent "world" state: the pet, lifetime statistics, settings, notes and
// the pomodoro timer. Everything here is saved to localStorage, so the pet
// keeps living between visits.

const clamp = (v) => Math.max(0, Math.min(100, v))

const emptyLife = () => ({
  focusSeconds: 0,
  nightSeconds: 0,
  words: 0,
  pomodoros: 0,
  maxWpm: 0,
  wpmSum: 0,
  wpmCount: 0,
  longestSession: 0,
})

export function createPet(name) {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
    name,
    born: Date.now(),
    stage: 'egg',
    form: null,
    hunger: 75,
    mood: 80,
    energy: 90,
    xp: 0,
    status: 'alive', // 'alive' | 'gone'
    goneAt: null,
    life: emptyLife(),
  }
}

const initialStats = {
  daily: {}, // { 'YYYY-MM-DD': focusSeconds }
  totalFocus: 0,
  totalWords: 0,
  longestSession: 0,
  pomodoros: 0,
  maxWpm: 0,
}

export const pickStats = (p) => (p ? { hunger: p.hunger, mood: p.mood, energy: p.energy, xp: p.xp } : null)

function addDaily(daily, seconds) {
  const key = dateKey()
  const next = { ...daily, [key]: (daily[key] ?? 0) + seconds }
  const keys = Object.keys(next)
  if (keys.length > 120) {
    keys.sort()
    for (const k of keys.slice(0, keys.length - 120)) delete next[k]
  }
  return next
}

export const usePetStore = create(
  persist(
    (set, get) => ({
      pet: null,
      memorials: [],
      stats: initialStats,
      notes: '',
      lastSeen: Date.now(),
      settings: { muted: false, theme: 'auto', workMin: 25, breakMin: 5, notify: false },
      pomodoro: { mode: 'work', running: false, endsAt: null, remaining: 25 * 60 },

      // ---------- lifecycle ----------
      adopt: (name) => set({ pet: createPet(name.trim() || 'Tabby'), lastSeen: Date.now() }),
      hatchNew: () => set({ pet: null }),
      touch: (now = Date.now()) => set({ lastSeen: now }),

      // ---------- simple setters ----------
      setNotes: (notes) => set({ notes }),
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),

      nudge: (delta) =>
        set((s) => {
          if (!s.pet) return {}
          const p = { ...s.pet }
          for (const k of ['hunger', 'mood', 'energy']) if (delta[k]) p[k] = clamp(p[k] + delta[k])
          if (delta.xp) p.xp += delta.xp
          return { pet: p }
        }),

      // ---------- per-tick stat changes ----------
      applyFocus: (dt, { wpm, hour, sessionSec }) =>
        set((s) => {
          const p = s.pet
          if (!p) return {}
          const m = dt / 60
          const r = RATES.focus
          let xpGain = r.xp * m
          if (wpm >= 70) xpGain *= 3
          else if (wpm >= 40) xpGain *= 2
          const moodRate = p.hunger < 20 || p.energy < 5 ? -0.5 : r.mood

          const life = {
            ...p.life,
            focusSeconds: p.life.focusSeconds + dt,
            nightSeconds: p.life.nightSeconds + (hour < 5 ? dt : 0),
            longestSession: Math.max(p.life.longestSession, sessionSec),
          }
          if (wpm > 0) {
            life.wpmSum += wpm * dt
            life.wpmCount += dt
            life.maxWpm = Math.max(life.maxWpm, wpm)
          }
          return {
            pet: {
              ...p,
              hunger: clamp(p.hunger + r.hunger * m),
              mood: clamp(p.mood + moodRate * m),
              energy: clamp(p.energy + r.energy * m),
              xp: p.xp + xpGain,
              life,
            },
            stats: {
              ...s.stats,
              daily: addDaily(s.stats.daily, dt),
              totalFocus: s.stats.totalFocus + dt,
              longestSession: Math.max(s.stats.longestSession, sessionSec),
              maxWpm: Math.max(s.stats.maxWpm, wpm),
            },
          }
        }),

      applySleep: (dt) =>
        set((s) => {
          const p = s.pet
          if (!p) return {}
          const m = dt / 60
          const r = RATES.sleep
          return {
            pet: {
              ...p,
              hunger: clamp(p.hunger + r.hunger * m),
              mood: clamp(p.mood + r.mood * m),
              energy: clamp(p.energy + r.energy * m),
            },
          }
        }),

      applyAway: (startSec, dt) =>
        set((s) => {
          const p = s.pet
          if (!p) return {}
          const d = awayDecay(startSec, dt)
          return {
            pet: {
              ...p,
              hunger: clamp(p.hunger + d.hunger),
              mood: clamp(p.mood + d.mood),
              energy: clamp(p.energy + d.energy),
            },
          }
        }),

      // Typing feeds the pet.
      feed: (chars) =>
        set((s) => {
          if (!s.pet) return {}
          return {
            pet: {
              ...s.pet,
              hunger: clamp(s.pet.hunger + chars * FEED_PER_CHAR),
              mood: clamp(s.pet.mood + chars * 0.01),
            },
          }
        }),

      addWords: (n) =>
        set((s) => ({
          stats: { ...s.stats, totalWords: s.stats.totalWords + n },
          pet: s.pet ? { ...s.pet, life: { ...s.pet.life, words: s.pet.life.words + n } } : null,
        })),

      /**
       * Checks for evolution or moving out after stats changed.
       * Returns an event object for the UI, or null.
       */
      settle: () => {
        const s = get()
        const p = s.pet
        if (!p || p.status !== 'alive') return null

        if (p.hunger <= 0 && p.mood <= 0) {
          const goneAt = Date.now()
          const memorial = {
            id: p.id,
            name: p.name,
            born: p.born,
            goneAt,
            stage: p.stage,
            form: p.form,
            xp: Math.floor(p.xp),
            ...p.life,
          }
          set({ pet: { ...p, status: 'gone', goneAt }, memorials: [memorial, ...s.memorials].slice(0, 24) })
          return { type: 'gone' }
        }

        const stage = stageForXp(p.xp)
        if (STAGE_ORDER.indexOf(stage) > STAGE_ORDER.indexOf(p.stage)) {
          const form = stage === 'adult' ? decideForm(p.life) : p.form
          set({ pet: { ...p, stage, form } })
          return { type: 'evolve', from: { stage: p.stage, form: p.form }, to: { stage, form } }
        }
        return null
      },

      // ---------- pomodoro ----------
      pomoStart: () =>
        set((s) => ({
          pomodoro: { ...s.pomodoro, running: true, endsAt: Date.now() + s.pomodoro.remaining * 1000 },
        })),
      pomoPause: () =>
        set((s) => ({
          pomodoro: {
            ...s.pomodoro,
            running: false,
            endsAt: null,
            remaining: Math.max(1, Math.ceil((s.pomodoro.endsAt - Date.now()) / 1000)),
          },
        })),
      pomoSetMode: (mode) =>
        set((s) => ({
          pomodoro: {
            mode,
            running: false,
            endsAt: null,
            remaining: (mode === 'work' ? s.settings.workMin : s.settings.breakMin) * 60,
          },
        })),
      pomoReset: () => get().pomoSetMode(get().pomodoro.mode),
      setDurations: (workMin, breakMin) => {
        set((s) => ({ settings: { ...s.settings, workMin, breakMin } }))
        if (!get().pomodoro.running) get().pomoReset()
      },
      /** Finishes the current phase. Returns true if it was a focus session. */
      pomoComplete: () => {
        const s = get()
        const wasWork = s.pomodoro.mode === 'work'
        const nextMode = wasWork ? 'break' : 'work'
        const patch = {
          pomodoro: {
            mode: nextMode,
            running: false,
            endsAt: null,
            remaining: (nextMode === 'work' ? s.settings.workMin : s.settings.breakMin) * 60,
          },
        }
        if (wasWork) {
          patch.stats = { ...s.stats, pomodoros: s.stats.pomodoros + 1 }
          if (s.pet && s.pet.status === 'alive') {
            patch.pet = {
              ...s.pet,
              xp: s.pet.xp + POMODORO_XP,
              mood: clamp(s.pet.mood + 15),
              hunger: clamp(s.pet.hunger + 5),
              life: { ...s.pet.life, pomodoros: s.pet.life.pomodoros + 1 },
            }
          }
        }
        set(patch)
        return wasWork
      },
    }),
    {
      name: 'tabby-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
