import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** GitHub Pages project site URL base; dev stays at the root. */
const PAGES_BASE = '/solowatching-webapp/'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? PAGES_BASE : '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      // GitHub Pages has no SPA fallback: serving index.html as 404.html lets
      // deep links like /solowatching-webapp/library boot the app correctly.
      name: 'github-pages-404-fallback',
      apply: 'build',
      closeBundle() {
        copyFileSync(resolve('dist/index.html'), resolve('dist/404.html'))
      },
    },
  ],
  build: {
    target: 'es2022',
  },
}))
