import { describe, expect, it } from 'vitest';
import { HIDDEN_ROWS, TOTAL_ROWS, Tetromino, createGame } from '@/engine/index.ts';
import type { Board } from '@/engine/index.ts';
import { buildLineClearScene } from '@/graphics/effects/scene.ts';
import { CLASSIC_ART } from '@/graphics/effects/testScenes.ts';

const boardWithFullBottomRow = (): Board => {
  const board = createGame(1).board.map((row) => [...row]);
  board[TOTAL_ROWS - 1] = Array.from({ length: 10 }, () => Tetromino.J);
  return board;
};

const stateAfter = (totalLinesCleared: number, seed = 1) => ({
  board: boardWithFullBottomRow(),
  seed,
  totalLinesCleared,
});

describe('buildLineClearScene', () => {
  const lineClear = {
    rowIndexes: [TOTAL_ROWS - 1],
    level: 1,
    elapsedMilliseconds: 95,
    durationMilliseconds: 190,
  };

  it('places cleared rows in the visible well with their pieces', () => {
    const scene = buildLineClearScene(stateAfter(3), lineClear, CLASSIC_ART);
    expect(scene.rows).toEqual([
      { y: (TOTAL_ROWS - 1 - HIDDEN_ROWS) * 16, cells: Array.from({ length: 10 }, () => 'J') },
    ]);
    expect(scene.power).toBe(1);
    expect(scene.progress).toBe(0.5);
  });

  it('keeps the seed fixed through a clear and changes it between clears', () => {
    const early = buildLineClearScene(
      stateAfter(3),
      { ...lineClear, elapsedMilliseconds: 0 },
      CLASSIC_ART,
    );
    const late = buildLineClearScene(stateAfter(3), lineClear, CLASSIC_ART);
    const next = buildLineClearScene(stateAfter(4), lineClear, CLASSIC_ART);
    expect(early.seed).toBe(late.seed);
    expect(next.seed).not.toBe(late.seed);
  });

  it('gives clears of different games different seeds', () => {
    const first = buildLineClearScene(stateAfter(1, 1), lineClear, CLASSIC_ART);
    const second = buildLineClearScene(stateAfter(1, 2), lineClear, CLASSIC_ART);
    expect(first.seed).not.toBe(second.seed);
  });
});
