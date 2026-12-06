import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' faz o site funcionar em https://<usuario>.github.io/<repo>/ sem configuração extra
export default defineConfig({
  base: './',
  plugins: [react()],
})
