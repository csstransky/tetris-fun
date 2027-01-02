import { HIDDEN_ROWS, getCell } from '@/engine/index.ts';
import type { Board, LineClear, Tetromino } from '@/engine/index.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { powerForLineCount } from '@/graphics/effects/impact.ts';
import type { ClearedRow, LineClearScene } from '@/graphics/effects/LineClearEffect.ts';

/** Spreads seeds apart so clears that differ by one line still look unrelated. */
const SEED_STRIDE = 64;

/**
 * Describes the moment of a line clear for the effects.
 *
 * @param totalLinesCleared - From the game state; with the first row it makes a seed that is
 *   fixed for the whole clear and differs between clears.
 */
export const buildLineClearScene = (
  board: Board,
  lineClear: LineClear,
  totalLinesCleared: number,
): LineClearScene => {
  const rows = lineClear.rowIndexes.map((rowIndex): ClearedRow => {
    const cells = board[rowIndex]?.map((_cell, column) =>
      getCell(board, { row: rowIndex, column }),
    );
    return {
      y: (rowIndex - HIDDEN_ROWS) * BLOCK_SIZE,
      cells: (cells ?? []).filter((cell): cell is Tetromino => cell !== null && cell !== undefined),
    };
  });
  return {
    rows,
    power: powerForLineCount(lineClear.rowIndexes.length),
    progress: Math.min(lineClear.elapsedMilliseconds / lineClear.durationMilliseconds, 1),
    elapsedMilliseconds: lineClear.elapsedMilliseconds,
    durationMilliseconds: lineClear.durationMilliseconds,
    seed: totalLinesCleared * SEED_STRIDE + (lineClear.rowIndexes[0] ?? 0),
  };
};
