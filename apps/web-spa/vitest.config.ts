import { defineConfig } from 'vitest/config'

// Kept separate from vite.config.ts: the React Router plugin is not needed (nor wanted) in tests.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ['app/**/*.test.ts'],
  },
})
