import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  define: {
    __DR_GFORM_BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __DR_GFORM_PROVENANCE_ID__: JSON.stringify('dr-gform-origin-v1'),
  },
})
