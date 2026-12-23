import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // GitHub Pages serves this project site from /audio-kopfrechnen/
  base: '/audio-kopfrechnen/',
  plugins: [vue()],
  test: {
    environment: 'jsdom',
  },
})
