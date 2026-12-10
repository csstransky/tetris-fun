import type { Tetromino } from '@/engine/index.ts';
import { TETROMINO_RAMPS, rampColors } from '@/graphics/palette.ts';
import { defineSprite } from '@/graphics/Sprite.ts';
import type { Sprite } from '@/graphics/Sprite.ts';

/** Width and height of one block, and so of one board cell, in art pixels. */
export const BLOCK_SIZE = 16;

/**
 * Width and height of each piece's emblem, the art in the middle of its block. The bevel around
 * it is shared by every block.
 */
const EMBLEM_SIZE = 10;

/**
 * Each tetromino's emblem, written with its ramp: `K` outline, `S` shadow, `B` base, `L` light and
 * `W` shine. Besides colour, the emblem shape tells pieces apart for colour-blind players.
 */
const EMBLEMS: Readonly<Record<Tetromino, readonly string[]>> = {
  I: [
    'BBBBKKBBBB',
    'BBBKWLKBBB',
    'BBKWLBSKBB',
    'BBKLLBSKBB',
    'BBKLLBSKBB',
    'BBKLLBSKBB',
    'BBKLLBSKBB',
    'BBKLBBSKBB',
    'BBBKBSKBBB',
    'BBBBKKBBBB',
  ],
  O: [
    'BBBBBBBBBB',
    'BWLSBBWLSB',
    'BLBSBBLBSB',
    'BSSKBBSSKB',
    'BBBBBBBBBB',
    'BBBBBBBBBB',
    'BWLSBBWLSB',
    'BLBSBBLBSB',
    'BSSKBBSSKB',
    'BBBBBBBBBB',
  ],
  T: [
    'BBBBBBBBBB',
    'BBBBKKBBBB',
    'BBBKWBKBBB',
    'BBBKLBKBBB',
    'BBKWLBSKBB',
    'BBKLLBSKBB',
    'BKWLBBSSKB',
    'BKLLBBSSKB',
    'BKKKKKKKKB',
    'BBBBBBBBBB',
  ],
  S: [
    'BBBBBBBBBB',
    'BBKKKKKKBB',
    'BKWWLLLLKB',
    'BKWLBBBSKB',
    'BKLBBBBSKB',
    'BKLBBBBSKB',
    'BKLBBBBSKB',
    'BKLSSSSSKB',
    'BBKKKKKKBB',
    'BBBBBBBBBB',
  ],
  Z: [
    'BBBBBBBBBB',
    'BBBKKKKBBB',
    'BBKWLLBKBB',
    'BKWLLBBSKB',
    'BKLLBBBSKB',
    'BKLBBBSSKB',
    'BKBBBSSSKB',
    'BBKBSSSKBB',
    'BBBKKKKBBB',
    'BBBBBBBBBB',
  ],
  J: [
    'BBBBKKBBBB',
    'BBBKWLKBBB',
    'BBKWLLBKBB',
    'BKWLLBBSKB',
    'KLLLBBBSSK',
    'KLLBBBSSSK',
    'BKLBBSSSKB',
    'BBKBSSSKBB',
    'BBBKSSKBBB',
    'BBBBKKBBBB',
  ],
  L: [
    'BBBBBBBBBB',
    'BBBKKKKBBB',
    'BBBKWLKBBB',
    'BKKKLLKKKB',
    'BKWLLBBSKB',
    'BKLLBBSSKB',
    'BKKKBSKKKB',
    'BBBKSSKBBB',
    'BBBKKKKBBB',
    'BBBBBBBBBB',
  ],
};

/**
 * Wraps a 10×10 emblem in the shared block bevel: a 1-pixel outline, two light rings on the top
 * and left with a shine in the corner, and two shadow rings on the bottom and right.
 *
 * @throws Error when the emblem is not 10×10.
 */
const surroundWithBevel = (emblem: readonly string[]): readonly string[] => {
  if (emblem.length !== EMBLEM_SIZE || emblem.some((row) => row.length !== EMBLEM_SIZE)) {
    throw new Error(`Block emblems must be ${EMBLEM_SIZE}×${EMBLEM_SIZE} pixels`);
  }
  return [
    'KKKKKKKKKKKKKKKK',
    'KWWLLLLLLLLLLLBK',
    'KWLLLLLLLLLLLBSK',
    ...emblem.map((row) => `KLL${row}SSK`),
    'KLBSSSSSSSSSSSSK',
    'KBSSSSSSSSSSSSSK',
    'KKKKKKKKKKKKKKKK',
  ];
};

const defineBlock = (tetromino: Tetromino): Sprite =>
  defineSprite(
    `block.${tetromino}`,
    surroundWithBevel(EMBLEMS[tetromino]),
    rampColors(TETROMINO_RAMPS[tetromino]),
  );

/** The 16×16 block every cell of a tetromino is drawn with, locked or falling. */
export const BLOCK_SPRITES: Readonly<Record<Tetromino, Sprite>> = {
  I: defineBlock('I'),
  O: defineBlock('O'),
  T: defineBlock('T'),
  S: defineBlock('S'),
  Z: defineBlock('Z'),
  J: defineBlock('J'),
  L: defineBlock('L'),
};

const GHOST_ROWS = [
  'LLLBBBBBBBBBBLLL',
  'L..............L',
  'L..............L',
  'B..............B',
  'B..............B',
  'B..............B',
  'B..............B',
  'B..............B',
  'B..............B',
  'B..............B',
  'B..............B',
  'B..............B',
  'B..............B',
  'L..............L',
  'L..............L',
  'LLLBBBBBBBBBBLLL',
];

const defineGhost = (tetromino: Tetromino): Sprite =>
  defineSprite(`ghost.${tetromino}`, GHOST_ROWS, rampColors(TETROMINO_RAMPS[tetromino]));

/**
 * The landing preview: a hollow outline in the piece's base tone with bright corners, so it
 * reads clearly without competing with real blocks.
 */
export const GHOST_SPRITES: Readonly<Record<Tetromino, Sprite>> = {
  I: defineGhost('I'),
  O: defineGhost('O'),
  T: defineGhost('T'),
  S: defineGhost('S'),
  Z: defineGhost('Z'),
  J: defineGhost('J'),
  L: defineGhost('L'),
};
