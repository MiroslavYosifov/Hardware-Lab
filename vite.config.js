import { defineConfig } from 'vite';

// Relative base + hash routing: the built site works from any GitHub Pages path.
export default defineConfig({
  base: './',
  test: {
    css: true,
    environment: 'jsdom',
    setupFiles: ['tests/setup.js'],
    testTimeout: 300_000,
  },
});
