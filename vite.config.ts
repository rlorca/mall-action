import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset URLs: the build must work from any sub-path.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
