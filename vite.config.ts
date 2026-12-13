import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the build works locally and under a GitHub Pages
// project path (https://<user>.github.io/binary-tree-visualizer/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
