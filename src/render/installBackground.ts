import type { Background } from '@/graphics/backgrounds/Background.ts';
import { getLandscapeDataUrl } from '@/render/landscape.ts';
import { getSpriteDataUrl } from '@/render/spriteAtlas.ts';

/** The images the stylesheets draw a background with, by custom property. */
const backgroundImages = (background: Background): Readonly<Record<string, string>> => ({
  '--sprite-landscape': getLandscapeDataUrl(background),
  '--sprite-particles-far': getSpriteDataUrl(background.particles.far),
  '--sprite-particles-near': getSpriteDataUrl(background.particles.near),
});

/** @returns The CSS custom properties of a background: its images as `url(...)` and `--color-sky`. */
export const backgroundProperties = (background: Background): Readonly<Record<string, string>> => ({
  ...Object.fromEntries(
    Object.entries(backgroundImages(background)).map(([name, url]) => [name, `url("${url}")`]),
  ),
  '--color-sky': background.sky,
});

/**
 * Publishes a background to the stylesheets through {@link backgroundProperties} on `root`. Also
 * colors the browser's own bars to match the sky where the page has a `theme-color`.
 */
export const installBackground = (root: HTMLElement, background: Background): void => {
  for (const [name, value] of Object.entries(backgroundProperties(background))) {
    root.style.setProperty(name, value);
  }
  root.ownerDocument
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', background.sky);
};

/**
 * Paints and decodes a background's images ahead of time, so that installing it later shows at
 * once, with no blank frame.
 */
export const preloadBackground = async (background: Background): Promise<void> => {
  await Promise.all(
    Object.values(backgroundImages(background)).map(async (dataUrl) => {
      const image = new Image();
      image.src = dataUrl;
      await image.decode();
    }),
  );
};
