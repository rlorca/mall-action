import { defineConfig } from 'vitest/config';

// base './' keeps every asset URL relative, so the build works under any sub-path.
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { include: ['test/**/*.test.ts', 'src/**/*.test.ts'], environment: 'node' },
});
