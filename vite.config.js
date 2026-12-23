import { cpSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Keep inference on the same origin, including MediaPipe's SIMD fallback.
cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/vision', { recursive: true })

// Served from https://ahadhashmani.github.io/fuellog-pro/
export default defineConfig({
  plugins: [react()],
  base: '/fuellog-pro/',
})
