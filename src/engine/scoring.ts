import {
  LINE_CLEAR_POINTS,
  LINES_PER_LEVEL,
  MAXIMUM_GRAVITY_LEVEL,
  STARTING_LEVEL,
} from '@/engine/constants.ts';

/**
 * @param clearedLineCount - Lines cleared by a single piece, 0 to 4.
 * @param level - The level the lines were cleared on, before any level up they cause.
 * @returns Points for the clear; `0` for a count outside the scoring table.
 */
export const scoreForClearedLines = (clearedLineCount: number, level: number): number => {
  const basePoints = LINE_CLEAR_POINTS[clearedLineCount] ?? 0;
  return basePoints * level;
};

/** @returns The level reached after clearing this many lines, one level per `LINES_PER_LEVEL`. */
export const levelForTotalLines = (totalLinesCleared: number): number => {
  return STARTING_LEVEL + Math.floor(totalLinesCleared / LINES_PER_LEVEL);
};

/**
 * Time for the piece to fall one row, from the guideline gravity curve:
 * seconds per row = (0.8 − (level − 1) × 0.007) ^ (level − 1).
 *
 * @param level - Clamped to 1 – `MAXIMUM_GRAVITY_LEVEL`.
 * @returns Milliseconds per row at normal speed (soft drop divides this by its factor).
 */
export const gravityIntervalMilliseconds = (level: number): number => {
  const cappedLevel = Math.min(Math.max(level, 1), MAXIMUM_GRAVITY_LEVEL);
  const secondsPerRow = (0.8 - (cappedLevel - 1) * 0.007) ** (cappedLevel - 1);
  return secondsPerRow * 1000;
};
