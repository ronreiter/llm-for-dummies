import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // served from https://ronreiter.github.io/llm-for-dummies/
  base: '/llm-for-dummies/',
  plugins: [react()],
})
