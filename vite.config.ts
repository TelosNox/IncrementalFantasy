import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  base: '/IncrementalFantasy/',
  plugins: [svelte()],
  // Only index.html is published. The first version (classic.html) and the trials are there with the dev server.
  test: {
    environment: 'node',
    include: ['tests/**/*.{test,spec}.ts'],
    setupFiles: ['tests/setup.ts'],
    // No test may depend on how fast the machine is. The limit would not stop a loop without an end either: it only looks at the clock afterwards.
    // What takes long is measured in runs, hours or turns instead, and the bot gives up after a fixed number of turns.
    testTimeout: 0,
  },
})
