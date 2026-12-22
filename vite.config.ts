import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset URLs, so the build runs from any sub-path (GitHub Pages).
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
