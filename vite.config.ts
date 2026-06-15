import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base must match the repo name so assets resolve on GitHub Pages
// (https://<user>.github.io/casa-de-gustavo/)
export default defineConfig({
  base: '/casa-de-gustavo/',
  plugins: [react()],
})
