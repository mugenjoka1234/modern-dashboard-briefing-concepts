import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // './' = relative asset paths — works at any deployment subdirectory
  // including GitHub Pages project sites
  base: './',
  plugins: [react(), tailwindcss()],
  // @ts-expect-error vitest type augmentation not compatible with Vite 8 bundled rolldown
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
})
