import { defineConfig } from 'vite';

// base './' so the static build works from any sub-path (e.g. GitHub Pages /mall-action/<impl>/).
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2022', chunkSizeWarningLimit: 2000 },
});
