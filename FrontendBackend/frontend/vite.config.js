import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  server:{
    proxy:{
      '/api':"http://localhost:3000" // here we need to remember that local host runs in http not https
    }
  },
  plugins: [react()],
})
