import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Cambia comentando la línea para alternar entre producción y backend local.
const API_TARGET = 'https://aquasteward.apps.isdapps.uk';
// const API_TARGET = 'http://127.0.0.1:3000';

// Configuración de Vite con proxy para evitar problemas de CORS en desarrollo web.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/socket.io': {
        target: API_TARGET,
        ws: true,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
