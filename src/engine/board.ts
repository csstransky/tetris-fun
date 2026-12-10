import { BOARD_COLUMNS, TOTAL_ROWS } from '@/engine/constants.ts';
import { getPieceCells } from '@/engine/tetrominoes.ts';
import type { ActivePiece, Board, BoardRow, Cell, Position } from '@/engine/types.ts';

const createEmptyRow = (): BoardRow => {
  return Array.from({ length: BOARD_COLUMNS }, (): Cell => null);
};

/** @returns A board of `TOTAL_ROWS` × `BOARD_COLUMNS` empty cells. */
export const createEmptyBoard = (): Board => {
  return Array.from({ length: TOTAL_ROWS }, createEmptyRow);
};

/**
 * Reads one cell. Use this instead of indexing `board` directly so out-of-range handling
 * (`noUncheckedIndexedAccess`) lives in one place.
 *
 * @returns The cell, or `undefined` when the position is outside the board.
 */
export const getCell = (board: Board, position: Position): Cell | undefined => {
  return board[position.row]?.[position.column];
};

/** @returns `true` when any of the piece's cells is outside the board or on a locked block. */
export const collides = (board: Board, piece: ActivePiece): boolean => {
  return getPieceCells(piece).some((position) => getCell(board, position) !== null);
};

/**
 * Locks a piece into the board.
 *
 * @returns A new board with the piece's cells filled. Cells outside the board are dropped.
 */
export const mergePiece = (board: Board, piece: ActivePiece): Board => {
  const rows = board.map((row) => [...row]);
  for (const position of getPieceCells(piece)) {
    const row = rows[position.row];
    if (row !== undefined && position.column >= 0 && position.column < BOARD_COLUMNS) {
      row[position.column] = piece.tetromino;
    }
  }
  return rows;
};

export interface LineClearResult {
  readonly board: Board;
  /** Row indexes (before collapsing) that were full and removed, top to bottom. */
  readonly clearedRowIndexes: readonly number[];
}

/**
 * Removes full rows and drops everything above them, adding empty rows at the top.
 *
 * @returns The original `board` reference when no row is full, so callers can compare by
 *   reference.
 */
export const clearCompletedLines = (board: Board): LineClearResult => {
  const clearedRowIndexes: number[] = [];
  const remainingRows: BoardRow[] = [];
  board.forEach((row, rowIndex) => {
    if (row.every((cell) => cell !== null)) {
      clearedRowIndexes.push(rowIndex);
    } else {
      remainingRows.push(row);
    }
  });

  if (clearedRowIndexes.length === 0) {
    return { board, clearedRowIndexes };
  }

  const newEmptyRows = Array.from({ length: clearedRowIndexes.length }, createEmptyRow);
  return { board: [...newEmptyRows, ...remainingRows], clearedRowIndexes };
};
