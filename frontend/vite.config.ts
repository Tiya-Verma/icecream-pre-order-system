import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mockBackend from './dev/mock-plugin'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Dev-only: if the Spring Boot backend on :8080 isn't running, serve
    // mock API responses directly from Vite so the frontend stays usable
    // without terminal-spamming proxy errors.
    mockBackend({ host: 'localhost', port: 8080 }),
  ],
  define: { global: 'globalThis' },
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
      '/ws':  { target: 'http://localhost:8080', changeOrigin: true, ws: true },
    },
  },
})
