import { UI_COLORS } from '@/graphics/palette.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
import { PAUSE_ICON, PLAY_ICON } from '@/graphics/sprites/icons.ts';
import { LANDSCAPE_COLORS } from '@/graphics/sprites/landscape.ts';
import { BUTTON_FRAME, PANEL_FRAME } from '@/graphics/sprites/scenery.ts';
import { getLandscapeDataUrl } from '@/render/landscape.ts';
import { getSpriteDataUrl } from '@/render/spriteAtlas.ts';

/** Sprites the stylesheets use, by the custom property suffix they are published under. */
const CSS_SPRITES: Readonly<Record<string, Sprite>> = {
  panel: PANEL_FRAME,
  button: BUTTON_FRAME,
  'icon-pause': PAUSE_ICON,
  'icon-play': PLAY_ICON,
};

/** @example toKebabCase('textDim'); // 'text-dim' */
const toKebabCase = (name: string): string =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * Publishes the palette and sprites as CSS custom properties on `root`, so stylesheets share one
 * source of colour with the canvas: `--color-text-dim` for `UI_COLORS.textDim`, and
 * `--sprite-panel` (a `url(...)`) for the panel frame, plus `--sprite-landscape` and
 * `--color-sky-top` for the page background. Call once, before the first render.
 */
export const installTheme = (root: HTMLElement): void => {
  for (const [name, color] of Object.entries(UI_COLORS)) {
    root.style.setProperty(`--color-${toKebabCase(name)}`, color);
  }
  root.style.setProperty('--color-sky-top', LANDSCAPE_COLORS.skyTop);
  for (const [name, sprite] of Object.entries(CSS_SPRITES)) {
    root.style.setProperty(`--sprite-${name}`, `url("${getSpriteDataUrl(sprite)}")`);
  }
  root.style.setProperty('--sprite-landscape', `url("${getLandscapeDataUrl()}")`);
};
