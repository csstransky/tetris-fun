import { createEmptyBoard } from '@/engine/board.ts';
import { BOARD_COLUMNS, TOTAL_ROWS } from '@/engine/constants.ts';
import { reduceGame } from '@/engine/game.ts';
import { GameActionType, Tetromino } from '@/engine/types.ts';
import type { Board, Cell, GameState } from '@/engine/types.ts';

/**
 * Builds a board from a picture of its bottom rows. `.` is empty and any other character is
 * filled with a placeholder T, since tests rarely care which piece locked there.
 *
 * @param bottomRows - Exactly `BOARD_COLUMNS` characters each, aligned to the board's bottom.
 * @throws Error when a row has the wrong width or there are more rows than the board has.
 * @example
 * boardFromRows(['#########.', '##########']); // a full bottom row, a gap at the right above it
 */
export const boardFromRows = (bottomRows: readonly string[]): Board => {
  const board = createEmptyBoard().map((row) => [...row]);
  const firstRowIndex = TOTAL_ROWS - bottomRows.length;
  bottomRows.forEach((picture, pictureIndex) => {
    if (picture.length !== BOARD_COLUMNS) {
      throw new Error(`Row picture must be ${String(BOARD_COLUMNS)} characters: "${picture}"`);
    }
    const row = board[firstRowIndex + pictureIndex];
    if (row === undefined) {
      throw new Error('Too many row pictures for the board');
    }
    for (let columnIndex = 0; columnIndex < BOARD_COLUMNS; columnIndex += 1) {
      const cell: Cell = picture.charAt(columnIndex) === '.' ? null : Tetromino.T;
      row[columnIndex] = cell;
    }
  });
  return board;
};

/** @returns One string per row: `.` for empty, otherwise the tetromino letter. */
export const boardToRows = (board: Board): string[] => {
  return board.map((row) => row.map((cell) => cell ?? '.').join(''));
};

/**
 * Ticks once for whatever is left of the line-clear pause, so the rows collapse and the next
 * piece spawns.
 *
 * @returns `state` unchanged when no line clear is under way.
 */
export const tickThroughLineClear = (state: GameState): GameState => {
  if (state.lineClear === null) {
    return state;
  }
  const remainingMilliseconds =
    state.lineClear.durationMilliseconds - state.lineClear.elapsedMilliseconds;
  return reduceGame(state, {
    type: GameActionType.Tick,
    elapsedMilliseconds: remainingMilliseconds,
  });
};
