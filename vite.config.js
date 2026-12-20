import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Relative base + hash routing: the built site works from any GitHub Pages path.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  test: {
    include: ['tests/**/*.test.{js,ts,tsx}'],
    css: true,
    environment: 'jsdom',
    setupFiles: ['tests/setup.js'],
    testTimeout: 300_000,
  },
});
