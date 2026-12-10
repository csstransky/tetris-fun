import { createEmptyBoard } from './board.ts';
import { BOARD_COLUMNS, TOTAL_ROWS } from './constants.ts';
import { Tetromino } from './types.ts';
import type { Board, Cell } from './types.ts';

/**
 * Builds a board from a picture of its bottom rows, e.g. `'##########'` for a full row and
 * `'#########.'` for a row with a gap at the right. Rows are aligned to the bottom of the board.
 * Filled cells use a placeholder tetromino since tests rarely care which piece locked there.
 */
export function boardFromRows(bottomRows: readonly string[]): Board {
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
}

/** Renders a board back to a picture of its rows ('.' empty, letter = tetromino). */
export function boardToRows(board: Board): string[] {
  return board.map((row) => row.map((cell) => cell ?? '.').join(''));
}
