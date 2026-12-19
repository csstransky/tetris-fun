import { describe, expect, it } from 'vitest';
import {
  collides,
  createEmptyBoard,
  findCompletedRows,
  getCell,
  mergePiece,
  removeRows,
} from '@/engine/board.ts';
import { BOARD_COLUMNS, TOTAL_ROWS } from '@/engine/constants.ts';
import { boardFromRows, boardToRows } from '@/engine/testHelpers.ts';
import { RotationState, Tetromino } from '@/engine/types.ts';
import type { ActivePiece } from '@/engine/types.ts';

const oPieceAt = (row: number, column: number): ActivePiece => ({
  tetromino: Tetromino.O,
  rotation: RotationState.Spawn,
  position: { row, column },
});

describe('createEmptyBoard', () => {
  it('creates an empty grid including the hidden rows', () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(TOTAL_ROWS);
    expect(board.every((row) => row.length === BOARD_COLUMNS)).toBe(true);
    expect(board.flat().every((cell) => cell === null)).toBe(true);
  });
});

describe('getCell', () => {
  it('returns undefined outside the board', () => {
    const board = createEmptyBoard();
    expect(getCell(board, { row: 0, column: -1 })).toBeUndefined();
    expect(getCell(board, { row: 0, column: BOARD_COLUMNS })).toBeUndefined();
    expect(getCell(board, { row: TOTAL_ROWS, column: 0 })).toBeUndefined();
    expect(getCell(board, { row: 0, column: 0 })).toBeNull();
  });
});

describe('collides', () => {
  const board = boardFromRows(['#.........']);

  it('allows a piece in open space', () => {
    expect(collides(board, oPieceAt(0, 4))).toBe(false);
  });

  it('detects the left wall, right wall and floor', () => {
    expect(collides(board, oPieceAt(0, -1))).toBe(true);
    expect(collides(board, oPieceAt(0, BOARD_COLUMNS - 1))).toBe(true);
    expect(collides(board, oPieceAt(TOTAL_ROWS - 1, 4))).toBe(true);
  });

  it('detects overlap with locked blocks', () => {
    expect(collides(board, oPieceAt(TOTAL_ROWS - 2, 0))).toBe(true);
    expect(collides(board, oPieceAt(TOTAL_ROWS - 2, 1))).toBe(false);
  });
});

describe('mergePiece', () => {
  it('writes the piece into a new board without mutating the original', () => {
    const board = createEmptyBoard();
    const merged = mergePiece(board, oPieceAt(TOTAL_ROWS - 2, 0));
    expect(boardToRows(merged).slice(-2)).toEqual(['OO........', 'OO........']);
    expect(board.flat().every((cell) => cell === null)).toBe(true);
  });
});

describe('findCompletedRows', () => {
  it('finds nothing when no row is full', () => {
    expect(findCompletedRows(boardFromRows(['#########.']))).toEqual([]);
  });

  it('lists full rows top to bottom, skipping the rows between them', () => {
    const board = boardFromRows(['##########', '#.#.#.#.#.', '##########', '.#.#.#.#.#']);
    expect(findCompletedRows(board)).toEqual([TOTAL_ROWS - 4, TOTAL_ROWS - 2]);
  });
});

describe('removeRows', () => {
  it('returns the same board when there is nothing to remove', () => {
    const board = boardFromRows(['#########.']);
    expect(removeRows(board, [])).toBe(board);
  });

  it.each([1, 2, 3, 4])('removes %i full rows and drops the rows above', (lineCount) => {
    const fullRows = Array.from({ length: lineCount }, () => '##########');
    const board = boardFromRows(['#.........', ...fullRows]);
    const result = removeRows(board, findCompletedRows(board));
    expect(boardToRows(result).at(-1)).toBe('T.........');
    expect(result).toHaveLength(TOTAL_ROWS);
  });

  it('removes non-adjacent rows and keeps the rows between them', () => {
    const board = boardFromRows(['##########', '#.#.#.#.#.', '##########', '.#.#.#.#.#']);
    const result = removeRows(board, [TOTAL_ROWS - 4, TOTAL_ROWS - 2]);
    expect(boardToRows(result).slice(-2)).toEqual(['T.T.T.T.T.', '.T.T.T.T.T']);
  });
});
