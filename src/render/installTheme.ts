import { UI_COLORS } from '@/graphics/palette.ts';
import type { Sprite } from '@/graphics/Sprite.ts';
import {
  PAUSE_ICON,
  PLAY_ICON,
  TOGGLE_OFF,
  TOGGLE_ON,
  WRENCH_ICON,
} from '@/graphics/sprites/icons.ts';
import {
  ARROW_DOWN_ICON,
  ARROW_LEFT_ICON,
  ARROW_RIGHT_ICON,
  ARROW_UP_ICON,
  KEY_CAP,
  KEY_CAP_SLICES,
} from '@/graphics/sprites/keys.ts';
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
  'icon-wrench': WRENCH_ICON,
  'toggle-on': TOGGLE_ON,
  'toggle-off': TOGGLE_OFF,
  'key-cap': KEY_CAP,
  'icon-arrow-left': ARROW_LEFT_ICON,
  'icon-arrow-right': ARROW_RIGHT_ICON,
  'icon-arrow-up': ARROW_UP_ICON,
  'icon-arrow-down': ARROW_DOWN_ICON,
};

/** @example toKebabCase('textDim'); // 'text-dim' */
const toKebabCase = (name: string): string =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * Publishes the palette and sprites as CSS custom properties on `root`, so stylesheets share one
 * source of colour with the canvas: `--color-text-dim` for `UI_COLORS.textDim`, `--sprite-panel`
 * (a `url(...)`) for the panel frame, `--key-cap-slice` for cutting the key cap, plus
 * `--sprite-landscape` and `--color-sky` for the page background. Call once, before the first
 * render.
 */
export const installTheme = (root: HTMLElement): void => {
  for (const [name, color] of Object.entries(UI_COLORS)) {
    root.style.setProperty(`--color-${toKebabCase(name)}`, color);
  }
  root.style.setProperty('--color-sky', LANDSCAPE_COLORS.sky);
  for (const [name, sprite] of Object.entries(CSS_SPRITES)) {
    root.style.setProperty(`--sprite-${name}`, `url("${getSpriteDataUrl(sprite)}")`);
  }
  const { top, right, bottom, left } = KEY_CAP_SLICES;
  root.style.setProperty('--key-cap-slice', `${top} ${right} ${bottom} ${left}`);
  root.style.setProperty('--sprite-landscape', `url("${getLandscapeDataUrl()}")`);
};
