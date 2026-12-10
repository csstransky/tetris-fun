import { BOARD_COLUMNS, TOTAL_ROWS } from './constants.ts';
import { getPieceCells } from './tetrominoes.ts';
import type { ActivePiece, Board, BoardRow, Cell, Position } from './types.ts';

function createEmptyRow(): BoardRow {
  return Array.from({ length: BOARD_COLUMNS }, (): Cell => null);
}

export function createEmptyBoard(): Board {
  return Array.from({ length: TOTAL_ROWS }, createEmptyRow);
}

/**
 * The single place grid cells are read. Returns `undefined` for positions outside the board,
 * which keeps `noUncheckedIndexedAccess` handling in one spot.
 */
export function getCell(board: Board, position: Position): Cell | undefined {
  return board[position.row]?.[position.column];
}

/** True when any cell is outside the board or overlaps a locked block. */
export function collides(board: Board, piece: ActivePiece): boolean {
  return getPieceCells(piece).some((position) => getCell(board, position) !== null);
}

/** Writes the piece's cells into a copy of the board. */
export function mergePiece(board: Board, piece: ActivePiece): Board {
  const rows = board.map((row) => [...row]);
  for (const position of getPieceCells(piece)) {
    const row = rows[position.row];
    if (row !== undefined && position.column >= 0 && position.column < BOARD_COLUMNS) {
      row[position.column] = piece.tetromino;
    }
  }
  return rows;
}

export interface LineClearResult {
  readonly board: Board;
  /** Row indexes (before collapsing) that were full and removed, top to bottom. */
  readonly clearedRowIndexes: readonly number[];
}

/** Removes full rows and drops everything above them, adding empty rows at the top. */
export function clearCompletedLines(board: Board): LineClearResult {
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
}
