import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  base: '/',   // important for deployment

  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path
      }
    }
  },

  preview: {
    host: '0.0.0.0',   // allow external access
    port: 10000,       // Render compatible
    allowedHosts: true // fix blocked host error
  }
})