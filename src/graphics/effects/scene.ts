import { HIDDEN_ROWS, getCell } from '@/engine/index.ts';
import type { GameState, LineClear, Tetromino } from '@/engine/index.ts';
import type { BlockArt } from '@/graphics/BlockArt.ts';
import { BLOCK_SIZE } from '@/graphics/sprites/blocks.ts';
import { powerForLineCount } from '@/graphics/effects/impact.ts';
import type { ClearedRow, LineClearScene } from '@/graphics/effects/LineClearEffect.ts';

/** Spreads seeds apart so clears that differ by one line still look unrelated. */
const SEED_STRIDE = 64;

/**
 * Describes the moment of a line clear for the effects.
 *
 * Its seed combines the game's own seed with the lines cleared so far and the first row, so it is
 * fixed for the whole clear, and differs between clears and between games.
 */
export const buildLineClearScene = (
  state: Pick<GameState, 'board' | 'seed' | 'totalLinesCleared'>,
  lineClear: LineClear,
  art: BlockArt,
  allowsFlashes = true,
): LineClearScene => {
  const { board } = state;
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
    seed: state.seed + state.totalLinesCleared * SEED_STRIDE + (lineClear.rowIndexes[0] ?? 0),
    art,
    allowsFlashes,
  };
};
