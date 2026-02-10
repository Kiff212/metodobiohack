import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuração padrão de build para Cloudflare Pages.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist'
  }
});
