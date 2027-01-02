import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Sends `/gallery` to `/gallery/` on the dev server, and likewise for any folder with a page. */
const redirectToTrailingSlash = (): Plugin => ({
  name: 'redirect-to-trailing-slash',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const { pathname, search } = new URL(request.url ?? '/', 'http://localhost');
      if (pathname.endsWith('/') || !existsSync(join(server.config.root, pathname, 'index.html'))) {
        next();
        return;
      }
      response.writeHead(302, { Location: `${pathname}/${search}` }).end();
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  appType: 'mpa',
  plugins: [react(), redirectToTrailingSlash()],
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
