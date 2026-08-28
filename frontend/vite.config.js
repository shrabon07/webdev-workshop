import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API + Sanctum during local dev so CORS is a non-issue locally.
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/sanctum': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
    host: true,
  },
  build: {
    outDir: '../public',
    emptyOutDir: false,
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        // Aggressive code-splitting: keep the initial bundle tiny.
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'react-vendor'
            }
            if (id.includes('axios')) return 'http'
            if (id.includes('i18next') || id.includes('react-i18next')) return 'i18n'
            if (id.includes('framer-motion')) return 'motion'
            if (id.includes('react-hook-form') || id.includes('zod') || id.includes('@hookform')) {
              return 'forms'
            }
            return 'vendor'
          }
        },
      },
    },
  },
})
