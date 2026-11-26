import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.BASE ?? '/',
  server: { port: 5190, strictPort: true },
  build: {
    target: 'es2023',
    // three is a single module of ~650 kB; it gets its own chunk below instead
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      // three changes far less often than the site does; keep it cached apart
      output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\/]three/ }] } },
    },
  },
})
