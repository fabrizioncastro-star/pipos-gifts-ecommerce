import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, las llamadas a /api se reenvían al servidor PHP
    // local (ej. XAMPP o `php -S localhost:8080` en la carpeta raíz).
    // En producción (Hostinger) no hace falta: /api vive en el mismo dominio.
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
