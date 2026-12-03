import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the app from /react-autumn/bonus-task/,
// Vercel serves it from the domain root.
export default defineConfig({
  plugins: [react()],
  base: process.env.VERCEL ? '/' : '/react-autumn/bonus-task/',
})
