/** The 4×4 Bayer matrix: the order in which pixels of each 4×4 tile turn on as coverage grows. */
const BAYER_MATRIX: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/** Distinct dither steps: 0 to 16 pixels of each 4×4 tile drawn. */
export const DITHER_LEVELS = 16;

/** @returns The coverage rounded to whole pixels of a 4×4 tile, from 0 to `DITHER_LEVELS`. */
export const ditherLevel = (coverage: number): number =>
  Math.round(Math.min(Math.max(coverage, 0), 1) * DITHER_LEVELS);

/**
 * Whether one pixel is drawn at a dither level. Levels nest: a pixel drawn at one level is drawn
 * at every higher level, so a fade never flickers.
 *
 * @param x - The pixel's column; only its position in the 4×4 tile matters.
 * @param y - The pixel's row; only its position in the 4×4 tile matters.
 * @param level - From 0 (nothing) to `DITHER_LEVELS` (everything).
 */
export const isPixelDrawn = (x: number, y: number, level: number): boolean => {
  const threshold = BAYER_MATRIX[((y % 4) + 4) % 4]?.[((x % 4) + 4) % 4] ?? 0;
  return threshold < level;
};
