import {
  BOARD_COLUMNS,
  Tetromino,
  VISIBLE_ROWS,
  lineClearDurationMilliseconds,
} from '@/engine/index.ts';
import { createBlockArt } from '@/graphics/BlockArt.ts';
import { CLASSIC_PALETTE } from '@/graphics/palettes/classic.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import type { LineClearPower, LineClearScene } from '@/graphics/effects/LineClearEffect.ts';

/** The level 1 look, which tests use unless they are about another palette. */
export const CLASSIC_ART = createBlockArt(CLASSIC_PALETTE);

/** The line-clear pause of a Tetris at level 1. */
const DURATION_MILLISECONDS = lineClearDurationMilliseconds(4, 1);

const PIECE_CYCLE = Object.values(Tetromino);

/**
 * A clear of `power` rows at the bottom of the well, each full of mixed pieces, for testing
 * effects at any moment of the pause.
 */
export const sampleScene = (
  power: LineClearPower,
  progress: number,
  seed = 7,
  art = CLASSIC_ART,
): LineClearScene => ({
  rows: Array.from({ length: power }, (_row, rowOffset) => ({
    y: (VISIBLE_ROWS - power + rowOffset) * BLOCK_SIZE,
    cells: Array.from(
      { length: BOARD_COLUMNS },
      (_cell, column) => PIECE_CYCLE[(column + rowOffset) % PIECE_CYCLE.length] ?? Tetromino.T,
    ),
  })),
  power,
  progress,
  elapsedMilliseconds: progress * DURATION_MILLISECONDS,
  durationMilliseconds: DURATION_MILLISECONDS,
  art,
  seed,
  allowsFlashes: true,
});

/** Moments spread across the whole pause, 0 to 1 inclusive. */
export const PROGRESS_SAMPLES: readonly number[] = Array.from(
  { length: 41 },
  (_value, index) => index / 40,
);
