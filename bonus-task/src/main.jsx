import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { usePetStore } from './store/usePetStore'
import { useUiStore } from './store/useUiStore'
import './styles/base.css'
import './styles/pet.css'
import './styles/components.css'

// Dev-only helper for testing from the console, e.g.
//   __tabby.pet.getState().nudge({ xp: 500 })
if (import.meta.env.DEV) window.__tabby = { pet: usePetStore, ui: useUiStore }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
