import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || "/Billing-and-Invoice-Management-System",
  server: {
    port: 3000,
    hmr: {
      overlay: false // This disables the error overlay if needed
    }
  }
})