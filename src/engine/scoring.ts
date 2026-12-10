import {
  LINE_CLEAR_POINTS,
  LINES_PER_LEVEL,
  MAXIMUM_GRAVITY_LEVEL,
  STARTING_LEVEL,
} from './constants.ts';

export function scoreForClearedLines(clearedLineCount: number, level: number): number {
  const basePoints = LINE_CLEAR_POINTS[clearedLineCount] ?? 0;
  return basePoints * level;
}

export function levelForTotalLines(totalLinesCleared: number): number {
  return STARTING_LEVEL + Math.floor(totalLinesCleared / LINES_PER_LEVEL);
}

/**
 * Time for the piece to fall one row at a level, from the Tetris Guideline gravity curve:
 * seconds per row = (0.8 − (level − 1) × 0.007) ^ (level − 1).
 */
export function gravityIntervalMilliseconds(level: number): number {
  const cappedLevel = Math.min(Math.max(level, 1), MAXIMUM_GRAVITY_LEVEL);
  const secondsPerRow = (0.8 - (cappedLevel - 1) * 0.007) ** (cappedLevel - 1);
  return secondsPerRow * 1000;
}
