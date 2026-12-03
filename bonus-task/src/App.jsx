import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, lazy } from 'react'
import Confetti from './components/Confetti'
import EvolutionOverlay from './components/EvolutionOverlay'
import Farewell from './components/Farewell'
import FlyingLetters from './components/FlyingLetters'
import Header from './components/Header'
import Onboarding from './components/Onboarding'
import PipWindow from './components/PipWindow'
import ReturnModal from './components/ReturnModal'
import ShareCardModal from './components/ShareCardModal'
import { useNightMode } from './hooks/useNightMode'
import { useTabPresence } from './hooks/useTabPresence'
import { useTabbyEngine } from './hooks/useTabbyEngine'
import HomePage from './pages/HomePage'
import { usePetStore } from './store/usePetStore'
import { useUiStore } from './store/useUiStore'

// Recharts is heavy — load the statistics page only when it is opened.
const StatsPage = lazy(() => import('./pages/StatsPage'))

export default function App() {
  useTabbyEngine()
  useTabPresence()
  useNightMode()

  const hasPet = usePetStore((s) => !!s.pet)
  const gone = usePetStore((s) => s.pet?.status === 'gone')
  const view = useUiStore((s) => s.view)

  let content
  if (!hasPet) {
    content = <Onboarding />
  } else if (gone) {
    content = <Farewell />
  } else {
    content = (
      <div className="app">
        <Header />
        <main className="main">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {view === 'stats' ? (
                <Suspense fallback={<p className="muted">Counting your focus minutes…</p>}>
                  <StatsPage />
                </Suspense>
              ) : (
                <HomePage />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="footer muted">
          Tabby lives in this tab · stay focused and it grows ♡
        </footer>
        <FlyingLetters />
        <Confetti />
        <ReturnModal />
        <EvolutionOverlay />
        <ShareCardModal />
      </div>
    )
  }

  return (
    <>
      {content}
      <PipWindow />
    </>
  )
}
