import type { Tetromino } from '@/engine/index.ts';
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

/** One jewel-toned ramp per tetromino. */
export const TETROMINO_RAMPS: Readonly<Record<Tetromino, ColorRamp>> = {
  I: { outline: '#082a44', shadow: '#1476a8', base: '#2cbce4', light: '#8ae8ff', shine: '#ffffff' },
  O: { outline: '#432400', shadow: '#b06400', base: '#f0a810', light: '#ffe066', shine: '#fffbe0' },
  T: { outline: '#2a0846', shadow: '#6824a8', base: '#a050e8', light: '#d8a4ff', shine: '#ffffff' },
  S: { outline: '#06341a', shadow: '#12883a', base: '#34c85a', light: '#acf274', shine: '#f2ffe2' },
  Z: { outline: '#46061a', shadow: '#a8182e', base: '#e83848', light: '#ff9c8c', shine: '#ffffff' },
  J: { outline: '#0a124c', shadow: '#1c38b0', base: '#3a70f0', light: '#94c2ff', shine: '#ffffff' },
  L: { outline: '#441804', shadow: '#a84a12', base: '#e07c2a', light: '#ffc282', shine: '#fff2dc' },
};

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

/** Colours of the screen around the board: page, well, frames, panels and text. */
export const UI_COLORS = {
  ink: '#000000',
  text: '#f4f4ff',
  textDim: '#9aa2d8',
  accent: '#ffc840',

  well: '#0a0c1e',
  wellMarkFaint: '#141834',
  wellMark: '#22284e',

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

/**
 * Colours of the line-clear effects, taken from the piece ramps and the screen colours so they
 * belong to the same palette.
 */
export const EFFECT_COLORS = {
  /** Pure white: the flash, the heart of a slash and the core of a burst of light. */
  core: '#ffffff',
  /** The pale halo around white light. */
  glow: TETROMINO_RAMPS.I.light,
  /** The cold edge of a slash or an orb. */
  edge: TETROMINO_RAMPS.I.shadow,

  smokeLight: UI_COLORS.panelLine,
  smokeMid: UI_COLORS.textDim,
  smokeShade: UI_COLORS.panelLineShadow,
  smokeOutline: UI_COLORS.wellMark,

  flameCore: TETROMINO_RAMPS.O.shine,
  flameLight: TETROMINO_RAMPS.O.light,
  flameBase: TETROMINO_RAMPS.O.base,
  flameShadow: TETROMINO_RAMPS.Z.base,
  flameOutline: TETROMINO_RAMPS.Z.outline,
} as const;
