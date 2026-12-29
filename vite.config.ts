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
  },
})
