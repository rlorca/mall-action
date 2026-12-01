import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset URLs: the build must work from any sub-path.
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
  // The soak-style rule tests run thousands of frames: allow for slow CI machines.
  test: { environment: 'node', include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
});
