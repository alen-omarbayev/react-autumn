# 🐾 Tabby — a focus pet that lives in your browser tab

## 💡 Project idea

Tabby is a productivity tool disguised as a Tamagotchi. A small creature lives in your tab and reacts to how focused you are:

- **you work** → it grows, gets happy and earns XP;
- **you type** → you feed it (letters literally fly into its mouth);
- **you leave the tab to procrastinate** → it gets sad, hungry and lonely, and lets you know from the favicon, the tab title, a floating window and notifications.

### Why
Most focus apps punish you with numbers and red charts, which are easy to ignore. Tabby uses guilt and cuteness instead. It's hard to open YouTube when a small pixel friend in the next tab is crying because of it. The pet turns abstract "focus time" into something you can see and care about:

- **Focus becomes growth.** Every focused minute is XP. Over days, the pet evolves from an egg into an adult whose look depends on *how* you work: at night, fast, or steadily.
- **Distraction has consequences you can feel.** Leave the tab and the favicon starts crying, the tab title begs you to come back, and when you return the pet is offended and turns its back on you.
- **No hard punishment.** A neglected pet doesn't die. It moves out, leaves a note, and you can start again. Gentle, not stressful.

### Who it's for
Students and anyone who works in a browser: writing essays, coding, studying. They need a light, fun nudge to stay on task, without installing anything or creating an account.

## 📝 The exact prompt

The project was generated from this prompt:

```text
Create a complete, original React application called "Tabby" — a virtual pet that lives in your browser tab and reacts to how focused you are. It's a productivity tool disguised as a Tamagotchi: when you work, the pet grows and is happy; when you leave the tab to procrastinate, it gets sad, hungry and lonely.

TECH STACK
- React + Vite
- Zustand for global state (persisted to localStorage)
- Framer Motion for animations
- Recharts for statistics
- The pet is drawn entirely in SVG (no image assets), with expressions controlled by state (eyes, mouth, eyebrows, blush, tears, body bounce)
- Fully responsive (mobile + desktop), deployable to Vercel

CORE MECHANICS
1. Focus detection:
   - Use the Page Visibility API (document.visibilitychange) and window focus/blur events to detect when the user leaves the tab.
   - Detect inactivity (no mouse/keyboard for 2+ minutes) → pet falls asleep with "Zzz" animation.
   - Built-in "Work Zone": a text editor area where the user writes notes. Measure typing speed (WPM) in real time; fast typing makes the pet excited and gives bonus XP.
2. Pet stats (0–100, shown as animated bars): Hunger, Mood, Energy, plus XP and Age.
   - Stats change every few seconds based on user behavior.
   - Typing "feeds" the pet: letters visually fly from the editor into the pet's mouth.
3. Offline time: when the user returns (or reopens the site), calculate how long they were away and apply consequences. Show a reaction modal, e.g. "You were gone 23 minutes. I ate your homework." The pet is offended and turns away for a few seconds.
4. Evolution: 4 stages — Egg → Baby → Teen → Adult, based on accumulated focus XP. The adult form depends on work style: "Night Owl" (works after midnight), "Sprinter" (high WPM), "Steady Worker" (long consistent sessions). Each form has a different SVG look and color palette.
5. Neglect: if stats reach zero, the pet doesn't die. It "moves out", leaving a farewell note and a memorial card with its lifetime stats. The user can hatch a new egg.

STAYING VISIBLE IN OTHER TABS (key feature)
- Dynamic favicon: draw the pet's face on a canvas and set it as the favicon. It changes with mood (happy → neutral → sad → crying) and animates (blinking) while the user is away.
- Dynamic tab title that escalates over time when the user is away: "😢 where are you?.." → "🍽️ I'm hungry" → "💔 fine, whatever". Restore the normal title on return.
- Picture-in-Picture mode: a "Take Tabby with you" button that uses the Document Picture-in-Picture API (window.documentPictureInPicture) to open a small always-on-top floating window with the live animated pet and its stats, so it stays visible over other tabs and apps. Feature-detect support; in unsupported browsers (Firefox, Safari), hide the button and show a friendly tooltip.
- Browser notifications (with permission request): after 10+ minutes away, send "Tabby misses you 🥺".

EXTRA FEATURES
- Pomodoro timer (25/5 by default, customizable). Completing a session triggers a celebration dance and confetti and gives XP.
- Petting: hovering or stroking over the pet makes it purr (hearts float up). Shaking the mouse fast makes it dizzy.
- Night mode: after 2:00 AM the pet yawns and suggests going to sleep; the UI switches to a dark theme.
- Statistics page: daily focus minutes chart for the last 7 days, current streak, total words typed, longest session.
- Shareable pet card: generate a downloadable PNG card with the pet's portrait, name, age, form, and focus hours.
- Name your pet on first launch (onboarding with egg hatching animation).
- Optional cute sound effects with a mute toggle.

DESIGN
- Playful, cozy pastel aesthetic with soft shadows and rounded shapes; distinctive, not a generic template.
- Smooth transitions between all emotions and states.
- Clear layout: pet in the center, stats bars, Work Zone editor, Pomodoro timer, and navigation to Stats.
- Must look great on mobile (stacked layout) and desktop.

DELIVERABLES
- Clean component structure (Pet, StatsBars, WorkZone, Pomodoro, PipWindow, StatsPage, Onboarding, etc.).
- All state persisted in localStorage so the pet "lives" between visits.
- A README with the project idea, features, tech stack, and setup/deploy instructions.
```

## ✨ Features

### Core mechanics
| Feature | How it works |
|---|---|
| **Focus detection** | Page Visibility API (`visibilitychange`) + `window` `focus`/`blur`. Clicking into Tabby's own PiP window does **not** count as leaving. |
| **Inactivity** | No mouse/keyboard for 2 minutes → the pet falls asleep (Zzz). Energy recovers while it naps. |
| **Work Zone** | A notes editor (saved automatically). Live **WPM** meter: 40+ WPM = ×2 XP, 70+ WPM = ×3 XP, 60+ WPM makes the pet excited. Pasting doesn't count. |
| **Stats** | Hunger, Mood, Energy (0–100, animated bars), XP and Age. Updated every second from timestamps, so throttled background tabs stay accurate. |
| **Feeding** | Every typed character adds hunger; a letter flies from the caret to the pet's mouth and it chomps. |
| **Offline time** | When you come back (or reopen the site) Tabby works out how long you were away, applies the losses, and shows a modal like *"You were gone 23 minutes. I ate your homework."* The pet turns its back on you for a few seconds. The first 30 minutes away hurt the most; after that the pet sulks slowly. |
| **Evolution** | Egg → Baby (30 XP) → Teen (400 XP) → Adult (1500 XP). The adult form depends on how you work: **🦉 Night Owl** (works after midnight), **⚡ Sprinter** (high WPM), **🌱 Steady Worker** (long sessions). Each form has its own SVG look and palette. The Stats page shows an "evolution forecast". |
| **Neglect** | When hunger *and* mood both reach 0, the pet doesn't die. It **moves out**, leaving a handwritten farewell note and a memorial card with its lifetime stats. Then you can hatch a new egg. |

### Staying visible from other tabs
- **Dynamic favicon**: the pet's face is drawn on a `<canvas>` and set as the favicon. It goes happy → neutral → sad → crying and **blinks** while you're away.
- **Escalating tab title**: `😢 where are you?..` → `🍽️ I'm hungry` (2 min) → `💔 fine, whatever` (5 min). Restored when you return.
- **Picture-in-Picture**: the "🎒 Take Tabby with you" button opens an always-on-top window (Document Picture-in-Picture API) with the live animated pet, its stats and the pomodoro timer. Rendered through a React portal, so it shares the same store. In unsupported browsers (Firefox, Safari) the button is hidden and a tooltip explains why.
- **Notifications**: turn on with 🔔. After 10+ minutes away you get *"Tabby misses you 🥺"*.

### Extras
- 🍅 **Pomodoro** (25/5 by default, configurable). Finishing a focus round gives +60 XP, a confetti shower and a dance.
- 💖 **Petting**: stroke the pet slowly with the cursor (or a finger) and it purrs, with hearts floating up. Shake the mouse fast and it gets dizzy.
- 🌙 **Night mode**: from 2:00 to 6:00 the UI switches to a dark theme and the pet yawns and suggests going to bed. The theme can also be forced (🌗 / ☀️ / 🌙).
- 📊 **Statistics page**: daily focus minutes for the last 7 days (Recharts), current streak, total words typed, longest session, pomodoros, best WPM, and former pets.
- 📸 **Shareable card**: a PNG with the pet's portrait, name, age, form, focus hours, words and XP, drawn on a canvas.
- 🥚 **Onboarding**: an egg drops in and cracks a little more with each letter of the name you type.
- 🔊 **Sound effects** made with the Web Audio API (no audio files), with a mute toggle.
- 💾 **Everything is persisted** in `localStorage`, so the pet "lives" between visits.

## 🛠 Tech stack
- **React 19 + Vite**
- **Zustand** (+ `persist` middleware) for global state
- **Framer Motion** for transitions, flips, flying letters, hearts, confetti and the evolution sequence
- **Recharts** for statistics (lazy-loaded)
- The pet is **100% SVG**: no images. Expressions (eyes, mouth, eyebrows, blush, tears, Zzz) are driven by state; looping animations are CSS keyframes, so they keep running inside the PiP window.
- Plain CSS with design tokens (light/dark), responsive: 3 columns on desktop, 2 on tablet, stacked on mobile.

## 📁 Structure
```
src/
├── App.jsx                     # screens: Onboarding / Farewell / main app
├── main.jsx
├── store/
│   ├── usePetStore.js          # persisted: pet, stats, settings, notes, pomodoro
│   └── useUiStore.js           # transient: presence, emotions, modals, PiP
├── hooks/
│   ├── useTabbyEngine.js       # focus/away/idle detection + 1s game tick
│   ├── useTabPresence.js       # favicon, tab title, notifications
│   └── useNightMode.js         # 2 AM dark theme + yawning
├── lib/
│   ├── constants.js            # stages, forms, palettes, balance numbers
│   ├── expression.js           # state → expression + speech bubble
│   ├── favicon.js  pip.js  petCard.js  sound.js  wpm.js  caret.js  time.js  anchors.js
├── components/
│   ├── Pet/PetSvg.jsx          # the SVG creature (all stages & forms)
│   ├── Pet/PetStage.jsx        # bubble, petting, shaking, offended flip
│   ├── StatsBars.jsx  WorkZone.jsx  FlyingLetters.jsx  Pomodoro.jsx
│   ├── PipWindow.jsx  Header.jsx  ReturnModal.jsx  EvolutionOverlay.jsx
│   ├── Onboarding.jsx  Farewell.jsx  ShareCardModal.jsx  Confetti.jsx  Modal.jsx
├── pages/
│   ├── HomePage.jsx
│   └── StatsPage.jsx
└── styles/ base.css  pet.css  components.css
```

## 🚀 Getting started
```bash
cd bonus-task
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the build locally
```

**Testing tip (dev mode only):** the stores are exposed as `window.__tabby`, so you can speed things up from the console:
```js
__tabby.pet.getState().nudge({ xp: 500 })            // grow faster
__tabby.pet.getState().nudge({ hunger: -50 })        // make it hungry
__tabby.ui.getState().celebrate()                     // confetti + dance
```

## ☁️ Deploy to GitHub Pages
```bash
npm run deploy    # builds and publishes dist/ into the bonus-task/ folder of the gh-pages branch
```
Live: https://alen-omarbayev.github.io/react-autumn/bonus-task/

## ☁️ Deploy to Vercel
1. Push the repository to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New… → Project** → import the repo.
3. Set **Root Directory** to `bonus-task`. The framework (Vite), build command (`npm run build`) and output directory (`dist`) are detected automatically (see `vercel.json`).
4. Click **Deploy**.

Or from the terminal: `npx vercel` inside `bonus-task/`.

## 🌐 Browser support
Everything works in modern browsers. The floating PiP window needs Chrome or Edge 116+. Notifications need permission; some mobile browsers block page notifications.
