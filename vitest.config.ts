import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/index.ts', 'src/**/*.stories.tsx'],
    },
    projects: [
      {
        extends: true,
        resolve: {
          // One Inertia stand-in for Storybook and the tests (.storybook/inertia.tsx).
          alias: [
            {
              find: /^@inertiajs\/react$/,
              replacement: fileURLToPath(new URL('./.storybook/inertia.tsx', import.meta.url)),
            },
          ],
        },
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
          exclude: ['tests/ssr/**'],
          setupFiles: ['tests/setup.ts'],
        },
      },
      {
        // Server rendering through the real `@inertiajs/react`, as a host's
        // SSR entry does: no stand-in, and no DOM unless a file asks for one.
        extends: true,
        test: {
          name: 'ssr',
          environment: 'node',
          include: ['tests/ssr/**/*.test.{ts,tsx}'],
          setupFiles: ['tests/ssr/setup.ts'],
        },
      },
    ],
  },
});
