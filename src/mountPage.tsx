import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/latin-400.css';
import { installTheme } from '@/render/installTheme.ts';
import '@/global.css';

/**
 * Renders a page into `#root` with the shared font, global styles and palette. Every HTML page,
 * the game and the gallery pages alike, starts here.
 *
 * @throws {Error} When the HTML page has no `#root` element.
 */
export const mountPage = (page: ReactNode): void => {
  const rootElement = document.getElementById('root');
  if (rootElement === null) {
    throw new Error('Root element #root is missing from the HTML page');
  }

  installTheme(document.documentElement);
  createRoot(rootElement).render(<StrictMode>{page}</StrictMode>);
};
