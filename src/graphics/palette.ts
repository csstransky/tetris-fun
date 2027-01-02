import type { SpriteColors } from '@/graphics/Sprite.ts';

/** Five tones of one hue, darkest to brightest, used to shade a single material. */
export interface ColorRamp {
  /** Near-black tint of the hue, drawn around the outside of a shape. */
  readonly outline: string;
  readonly shadow: string;
  readonly base: string;
  readonly light: string;
  /** The brightest glint, used for a few pixels at most. */
  readonly shine: string;
}

/**
 * The pixel characters a ramp is written with in sprites: `K` outline, `S` shadow, `B` base,
 * `L` light and `W` shine.
 */
export const rampColors = (ramp: ColorRamp): SpriteColors => ({
  K: ramp.outline,
  S: ramp.shadow,
  B: ramp.base,
  L: ramp.light,
  W: ramp.shine,
});

/**
 * Colors of the screen around the board: panels, buttons, key caps and text. They are the same at
 * every level; the board's own colors come from its `BlockPalette`.
 */
export const UI_COLORS = {
  ink: '#000000',
  text: '#f4f4ff',
  textDim: '#9aa2d8',
  accent: '#ffc840',

  metalDark: '#262c5e',
  metal: '#4a5498',
  metalLight: '#9aa6e0',
  gold: '#ffc840',
  goldShadow: '#a06a12',

  panel: '#0a0c1e',
  panelLine: '#e8ecff',
  panelLineShadow: '#4a5080',

  buttonShadow: '#6a3a06',
  button: '#c47818',
  buttonLight: '#ffd060',

  keyRim: '#f4f4ff',
  keyFace: '#c8cce4',
  keyShade: '#8a90b8',
  keySide: '#4a5080',
  keyLegend: '#10122a',
  keyLegendFaint: '#7a80a0',
} as const;
