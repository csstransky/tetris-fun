import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/latin-400.css';
import { STARTING_LEVEL } from '@/engine/index.ts';
import { backgroundForLevel } from '@/graphics/levels/levelBackgrounds.ts';
import { installBackground } from '@/render/installBackground.ts';
import { installTheme } from '@/render/installTheme.ts';
import '@/global.css';

/**
 * Renders a page into `#root` with the shared font, global styles, palette and the first level's
 * background. Every HTML page, the game and the gallery pages alike, starts here.
 *
 * @throws {Error} When the HTML page has no `#root` element.
 */
export const mountPage = (page: ReactNode): void => {
  const rootElement = document.getElementById('root');
  if (rootElement === null) {
    throw new Error('Root element #root is missing from the HTML page');
  }

  installTheme(document.documentElement);
  installBackground(document.documentElement, backgroundForLevel(STARTING_LEVEL));
  createRoot(rootElement).render(<StrictMode>{page}</StrictMode>);
};
