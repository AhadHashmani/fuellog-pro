import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://ahadhashmani.github.io/fuellog-pro/
export default defineConfig({
  plugins: [react()],
  base: '/fuellog-pro/',
})
