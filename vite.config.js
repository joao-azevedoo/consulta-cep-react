import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'versao-react',
  base: './',
  plugins: [react()],
  build: { outDir: '../docs', emptyOutDir: true },
});
