import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/latin-400.css';
import { App } from '@/components/App.tsx';
import { installTheme } from '@/render/installTheme.ts';
import '@/global.css';

const rootElement = document.getElementById('root');
if (rootElement === null) {
  throw new Error('Root element #root is missing from index.html');
}

installTheme(document.documentElement);

/** The sprite gallery, at `?sprites` on the dev server. Production builds leave it out entirely. */
const SpriteGallery =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('sprites')
    ? lazy(() =>
        import('@/components/SpriteGallery.tsx').then((module) => ({
          default: module.SpriteGallery,
        })),
      )
    : null;

/**
 * The line-clear effects gallery, at `?effects` on the dev server. Production builds leave it out
 * entirely.
 */
const EffectGallery =
  import.meta.env.DEV && new URLSearchParams(window.location.search).has('effects')
    ? lazy(() =>
        import('@/components/EffectGallery.tsx').then((module) => ({
          default: module.EffectGallery,
        })),
      )
    : null;

const DevelopmentPage = SpriteGallery ?? EffectGallery;

createRoot(rootElement).render(
  <StrictMode>
    {DevelopmentPage === null ? (
      <App />
    ) : (
      <Suspense fallback={null}>
        <DevelopmentPage />
      </Suspense>
    )}
  </StrictMode>,
);
