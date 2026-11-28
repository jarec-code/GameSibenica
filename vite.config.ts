import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:single` vytvorí jeden samostatný súbor dist-single/index.html (len voľná hra, bez servera).
export default defineConfig(({ mode }) => ({
  base: mode === 'single' ? './' : '/',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  build: mode === 'single' ? { outDir: 'dist-single' } : {},
  // pri vývoji (`npm run dev`) posiela Vite volania /api na lokálny server (`npm run dev:server`)
  server: { proxy: { '/api': 'http://localhost:3000' } },
  test: { environment: 'node' },
}));
