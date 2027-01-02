import { UI_COLORS } from '@/graphics/palette.ts';
import type { BoardColors } from '@/graphics/palettes/BlockPalette.ts';
import { defineBeveledNineSlice, defineSprite } from '@/graphics/Sprite.ts';
import type { NineSliceSprite, Sprite } from '@/graphics/Sprite.ts';

const WELL_ROWS = [
  'Mm------------mm',
  'm---------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  '----------------',
  'm---------------',
  'm---------------',
];

/**
 * One empty board cell. Small marks sit where four cells meet, a softer guide than grid lines,
 * which would be thinner than an art pixel.
 */
export const createWellTile = (colors: BoardColors): Sprite =>
  defineSprite('well.cell', WELL_ROWS, {
    '-': colors.well,
    m: colors.wellMarkFaint,
    M: colors.wellMark,
  });

/**
 * The metal frame around the board, with a bright trim on the inside edge. Its middle is
 * see-through; the board is drawn there.
 */
export const createBoardFrame = (colors: BoardColors): NineSliceSprite =>
  defineBeveledNineSlice(
    'frame.board',
    { lit: 'KHMMMDgK', shaded: 'KDDDDMGK', center: '.' },
    {
      K: UI_COLORS.ink,
      H: colors.frameLight,
      M: colors.frame,
      D: colors.frameDark,
      G: colors.trim,
      g: colors.trimShadow,
    },
  );

/** The black, white-edged box behind HUD readouts and the next-piece queue. */
export const PANEL_FRAME = defineBeveledNineSlice(
  'frame.panel',
  { lit: 'KWWKFFFF', shaded: 'KGGKFFFF', center: 'F' },
  {
    K: UI_COLORS.ink,
    W: UI_COLORS.panelLine,
    G: UI_COLORS.panelLineShadow,
    F: UI_COLORS.panel,
  },
);

/** A raised gold button. */
export const BUTTON_FRAME = defineBeveledNineSlice(
  'frame.button',
  { lit: 'KLLBBBBB', shaded: 'KSSBBBBB', center: 'B' },
  {
    K: UI_COLORS.ink,
    L: UI_COLORS.buttonLight,
    B: UI_COLORS.button,
    S: UI_COLORS.buttonShadow,
  },
);
