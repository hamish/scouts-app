import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import wasm from 'vite-plugin-wasm'
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig({
  plugins: [wasm(), topLevelAwait(), react()],

  esbuild: {
    target: 'esnext'
  },

  worker: {
    format: 'es',
    plugins: () => [wasm(), topLevelAwait()],
  },

  optimizeDeps: {
    exclude: ['@automerge/automerge-wasm/bundler/bindgen_bg.wasm', '@syntect/wasm'],
  },

  server: {
    fs: {
      strict: false,
    },
  },
})