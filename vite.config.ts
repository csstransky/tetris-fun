import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  appType: 'mpa',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@gallery': fileURLToPath(new URL('./gallery', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['{src,gallery}/**/*.test.ts'],
  },
});
