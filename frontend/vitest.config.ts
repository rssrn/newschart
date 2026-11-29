import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    css: true,
    exclude: ['**/node_modules/**', '**/a11y/**'],
    // Node 25+ defines its own global localStorage, which is unusable without --localstorage-file
    // and shadows jsdom's, so tests see `localStorage` as undefined. Turn Node's off in workers.
    execArgv: ['--no-experimental-webstorage'],
  },
});
