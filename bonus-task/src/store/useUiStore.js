import { create } from 'zustand'
import { OFFENDED_MS } from '../lib/constants'

// Transient UI state (not persisted): presence, timers for short-lived
// emotions, modals, flying letters, picture-in-picture window, etc.
let letterId = 0

export const useUiStore = create((set) => ({
  view: 'home', // 'home' | 'stats'
  clock: Date.now(),

  // presence
  away: false,
  awayStart: 0,
  awayBefore: null,
  idle: false,
  lastActivity: Date.now(),
  sessionSec: 0,
  wpm: 0,
  night: false,

  // short-lived emotions (timestamps until which they are active)
  offendedUntil: 0,
  dizzyUntil: 0,
  purrUntil: 0,
  eatUntil: 0,
  yawnUntil: 0,
  celebrateUntil: 0,
  confettiKey: 0,

  // overlays
  returnInfo: null,
  evolution: null,
  shareOpen: false,

  // picture-in-picture
  pip: null, // { win, root }
  pipFocused: false,

  letters: [],

  setView: (view) => set({ view }),
  setClock: (clock) => set({ clock }),
  setWpm: (wpm) => set((s) => (s.wpm === wpm ? {} : { wpm })),
  setIdle: (idle) => set({ idle }),
  setNight: (night) => set((s) => (s.night === night ? {} : { night })),
  markActivity: (now) => set({ lastActivity: now }),
  addSession: (dt) => set((s) => ({ sessionSec: s.sessionSec + dt })),
  endSession: () => set({ sessionSec: 0 }),

  goAway: (now, before) => set({ away: true, awayStart: now, awayBefore: before, sessionSec: 0 }),
  comeBack: (now) => set({ away: false, lastActivity: now, idle: false }),

  showReturn: (info) => set({ returnInfo: info, offendedUntil: Date.now() + OFFENDED_MS }),
  closeReturn: () => set({ returnInfo: null }),
  showEvolution: (evolution) => set({ evolution }),
  closeEvolution: () => set({ evolution: null }),
  setShareOpen: (shareOpen) => set({ shareOpen }),

  purr: (ms = 1400) => set({ purrUntil: Date.now() + ms }),
  dizzy: (ms = 3000) => set({ dizzyUntil: Date.now() + ms }),
  eat: () => set({ eatUntil: Date.now() + 350 }),
  yawn: () => set({ yawnUntil: Date.now() + 2600 }),
  celebrate: () => set((s) => ({ celebrateUntil: Date.now() + 4500, confettiKey: s.confettiKey + 1 })),

  setPip: (pip) => set({ pip }),
  setPipFocused: (pipFocused) => set({ pipFocused }),

  addLetter: (ch, from, to) =>
    set((s) => (s.letters.length > 14 ? {} : { letters: [...s.letters, { id: ++letterId, ch, from, to }] })),
  removeLetter: (id) => set((s) => ({ letters: s.letters.filter((l) => l.id !== id) })),
}))
