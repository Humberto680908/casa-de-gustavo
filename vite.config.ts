import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// base must match the repo name so assets resolve on GitHub Pages
// (https://<user>.github.io/casa-de-gustavo/)
export default defineConfig({
  base: '/casa-de-gustavo/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        // sitio de la casa (index.html) + inventario de bisutería (inventario.html)
        main: resolve(__dirname, 'index.html'),
        inventario: resolve(__dirname, 'inventario.html'),
      },
    },
  },
})
