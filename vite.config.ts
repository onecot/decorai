import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Vendor chunks: dependencies
          if (id.includes('node_modules/react/')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/@supabase/')) {
            return 'vendor-supabase'
          }
          if (id.includes('node_modules/')) {
            return 'vendor'
          }
          // Heavy page components: each gets its own chunk
          if (id.includes('/pages/ProjectStep1')) {
            return 'page-project-step1'
          }
          if (id.includes('/pages/ProjectStep2')) {
            return 'page-project-step2'
          }
          if (id.includes('/pages/ProjectStep3')) {
            return 'page-project-step3'
          }
          if (id.includes('/pages/Admin')) {
            return 'page-admin'
          }
          if (id.includes('/pages/Profile')) {
            return 'page-profile'
          }
        },
        chunkFileNames: 'assets/[name]-[hash].js',
      },
    },
  },
})
