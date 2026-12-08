import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Un solo index.html con todo dentro (JS, CSS, fotos, fuentes y logos como data:) para alojarlo en cualquier lado.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  build: { assetsInlineLimit: Number.MAX_SAFE_INTEGER, cssCodeSplit: false, modulePreload: { polyfill: false }, target: 'es2019' },
})
