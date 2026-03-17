import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Browser calls /api/news?... → Vite forwards it to GNews server-side
      // The browser only ever talks to localhost, so CORS never triggers
      '/api/news': {
        target: 'https://gnews.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/news/, '/api/v4/search'),
      },
    },
  },
})
