import { describe, expect, it } from 'vitest';
import { HIDDEN_ROWS, TOTAL_ROWS, Tetromino, createGame } from '@/engine/index.ts';
import type { Board } from '@/engine/index.ts';
import { LINE_CLEAR_EFFECTS, pickLineClearEffect } from '@/graphics/effects/pool.ts';
import { buildLineClearScene } from '@/graphics/effects/scene.ts';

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
    const scene = buildLineClearScene(stateAfter(3), lineClear);
    expect(scene.rows).toEqual([
      { y: (TOTAL_ROWS - 1 - HIDDEN_ROWS) * 16, cells: Array.from({ length: 10 }, () => 'J') },
    ]);
    expect(scene.power).toBe(1);
    expect(scene.progress).toBe(0.5);
  });

  it('keeps the seed fixed through a clear and changes it between clears', () => {
    const early = buildLineClearScene(stateAfter(3), { ...lineClear, elapsedMilliseconds: 0 });
    const late = buildLineClearScene(stateAfter(3), lineClear);
    const next = buildLineClearScene(stateAfter(4), lineClear);
    expect(early.seed).toBe(late.seed);
    expect(next.seed).not.toBe(late.seed);
  });
  it('lets the same first clear play any effect, depending on the game', () => {
    const effects = Array.from({ length: 200 }, (_value, gameNumber) => {
      const { seed } = createGame(gameNumber * 7919);
      return pickLineClearEffect(buildLineClearScene(stateAfter(1, seed), lineClear).seed);
    });
    expect(new Set(effects)).toEqual(new Set(LINE_CLEAR_EFFECTS));
  });

  it('plays a varied run of effects within one game', () => {
    const effects = Array.from({ length: 40 }, (_value, clearNumber) =>
      pickLineClearEffect(buildLineClearScene(stateAfter(clearNumber + 1, 99), lineClear).seed),
    );
    expect(new Set(effects).size).toBeGreaterThan(LINE_CLEAR_EFFECTS.length / 2);
  });
});
