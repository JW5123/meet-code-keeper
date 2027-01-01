import { defineConfig } from 'vite'
import { crx } from '@crxjs/vite-plugin'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import manifest from './manifest.config'

export default defineConfig(({ mode }) => ({
  plugins: mode === 'test' ? [] : [react(), tailwind(), crx({ manifest })],
}))
