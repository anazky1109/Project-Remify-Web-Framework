import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'classic', // <-- FIX untuk error "React is not defined"
    }),
  ],
})
