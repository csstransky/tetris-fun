import type { Tetromino } from '@/engine/index.ts';
import { UI_COLORS } from '@/graphics/palette.ts';
import type { ColorRamp } from '@/graphics/palette.ts';

/** Colors of the line-clear effects. */
export interface EffectColors {
  /** Pure white: the flash, the heart of a slash and the core of a burst of light. */
  readonly core: string;
  /** The pale halo around white light. */
  readonly glow: string;
  /** The cold edge of a slash or an orb. */
  readonly edge: string;

  readonly smokeLight: string;
  readonly smokeMid: string;
  readonly smokeShade: string;
  readonly smokeOutline: string;

  readonly flameCore: string;
  readonly flameLight: string;
  readonly flameBase: string;
  readonly flameShadow: string;
  readonly flameOutline: string;
}

/** Colors of the empty well and the frame around it. */
export interface BoardColors {
  /** Kept dark in every palette, so blocks and ghosts stand out against it. */
  readonly well: string;
  readonly wellMarkFaint: string;
  readonly wellMark: string;
  readonly frameDark: string;
  readonly frame: string;
  readonly frameLight: string;
  /** The bright line on the inside edge of the frame. */
  readonly trim: string;
  readonly trimShadow: string;
}

/** Every color on the board: the blocks, the well and its frame, and the line-clear effects. */
export interface BlockPalette {
  /** A short stable name for links, for example `stained-glass`. */
  readonly id: string;
  /** Shown in the gallery, for example `Stained glass`. */
  readonly name: string;
  readonly ramps: Readonly<Record<Tetromino, ColorRamp>>;
  /** Ghost outline colors for pieces whose base is too dark to see against the well. */
  readonly ghostColors: Readonly<Partial<Record<Tetromino, string>>>;
  readonly boardColors: BoardColors;
  readonly effectColors: EffectColors;
}

/** A palette as it is written, without the colors {@link definePalette} fills in. */
export interface BlockPaletteDefinition extends Omit<BlockPalette, 'effectColors' | 'ghostColors'> {
  readonly ghostColors?: BlockPalette['ghostColors'];
  readonly effectColors?: Partial<EffectColors>;
}

/**
 * Builds a palette, taking every effect color it leaves out from its own ramps (light from the I
 * piece, flames from the O and Z pieces), so effects match the blocks they destroy. Smoke defaults
 * to the grays of the screen.
 */
export const definePalette = (definition: BlockPaletteDefinition): BlockPalette => {
  const { I, O, Z } = definition.ramps;
  return {
    ghostColors: {},
    ...definition,
    effectColors: {
      core: '#ffffff',
      glow: I.light,
      edge: I.shadow,

      smokeLight: UI_COLORS.panelLine,
      smokeMid: UI_COLORS.textDim,
      smokeShade: UI_COLORS.panelLineShadow,
      smokeOutline: '#22284e',

      flameCore: O.shine,
      flameLight: O.light,
      flameBase: O.base,
      flameShadow: Z.base,
      flameOutline: Z.outline,
      ...definition.effectColors,
    },
  };
};
