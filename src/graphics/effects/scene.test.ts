import { describe, expect, it } from 'vitest';
import { HIDDEN_ROWS, TOTAL_ROWS, Tetromino, createGame } from '@/engine/index.ts';
import type { Board } from '@/engine/index.ts';
import { buildLineClearScene } from '@/graphics/effects/scene.ts';

const boardWithFullBottomRow = (): Board => {
  const board = createGame(1).board.map((row) => [...row]);
  board[TOTAL_ROWS - 1] = Array.from({ length: 10 }, () => Tetromino.J);
  return board;
};

describe('buildLineClearScene', () => {
  const lineClear = {
    rowIndexes: [TOTAL_ROWS - 1],
    elapsedMilliseconds: 95,
    durationMilliseconds: 190,
  };

  it('places cleared rows in the visible well with their pieces', () => {
    const scene = buildLineClearScene(boardWithFullBottomRow(), lineClear, 3);
    expect(scene.rows).toEqual([
      { y: (TOTAL_ROWS - 1 - HIDDEN_ROWS) * 16, cells: Array.from({ length: 10 }, () => 'J') },
    ]);
    expect(scene.power).toBe(1);
    expect(scene.progress).toBe(0.5);
  });

  it('keeps the seed fixed through a clear and changes it between clears', () => {
    const board = boardWithFullBottomRow();
    const early = buildLineClearScene(board, { ...lineClear, elapsedMilliseconds: 0 }, 3);
    const late = buildLineClearScene(board, lineClear, 3);
    const next = buildLineClearScene(board, lineClear, 4);
    expect(early.seed).toBe(late.seed);
    expect(next.seed).not.toBe(late.seed);
  });
});
