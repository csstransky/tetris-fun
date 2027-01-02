import { describe, expect, it } from 'vitest';
import {
  ALL_TETROMINOES,
  createSpawnPiece,
  getPieceCells,
  getShapeCells,
} from '@/engine/tetrominoes.ts';
import { RotationState, Tetromino } from '@/engine/types.ts';
import type { Position, Tetromino as TetrominoType } from '@/engine/types.ts';

const picture = (cells: readonly Position[], size: number): string[] => {
  const rows = Array.from({ length: size }, () => Array.from({ length: size }, () => '.'));
  for (const cell of cells) {
    const row = rows[cell.row];
    if (row !== undefined) row[cell.column] = '#';
  }
  return rows.map((row) => row.join(''));
};

describe('tetromino shapes', () => {
  it('defines all seven tetrominoes with four cells in every orientation', () => {
    expect(ALL_TETROMINOES).toHaveLength(7);
    for (const tetromino of ALL_TETROMINOES) {
      for (const rotation of [0, 1, 2, 3] as const) {
        expect(getShapeCells(tetromino, rotation)).toHaveLength(4);
      }
    }
  });

  it('rotates the T piece through the four Super Rotation System orientations', () => {
    expect(picture(getShapeCells(Tetromino.T, RotationState.Spawn), 3)).toEqual([
      '.#.',
      '###',
      '...',
    ]);
    expect(picture(getShapeCells(Tetromino.T, RotationState.Right), 3)).toEqual([
      '.#.',
      '.##',
      '.#.',
    ]);
    expect(picture(getShapeCells(Tetromino.T, RotationState.Reverse), 3)).toEqual([
      '...',
      '###',
      '.#.',
    ]);
    expect(picture(getShapeCells(Tetromino.T, RotationState.Left), 3)).toEqual([
      '.#.',
      '##.',
      '.#.',
    ]);
  });

  it('rotates the I piece within its 4×4 box', () => {
    expect(picture(getShapeCells(Tetromino.I, RotationState.Spawn), 4)).toEqual([
      '....',
      '####',
      '....',
      '....',
    ]);
    expect(picture(getShapeCells(Tetromino.I, RotationState.Right), 4)).toEqual([
      '..#.',
      '..#.',
      '..#.',
      '..#.',
    ]);
  });

  it('keeps the O piece identical in every orientation', () => {
    const spawn = getShapeCells(Tetromino.O, RotationState.Spawn);
    for (const rotation of [1, 2, 3] as const) {
      const cells = getShapeCells(Tetromino.O, rotation);
      expect(cells).toHaveLength(spawn.length);
      expect(cells).toEqual(expect.arrayContaining([...spawn]));
    }
  });
});

describe('createSpawnPiece', () => {
  const expectedColumns: Record<TetrominoType, number[]> = {
    I: [3, 4, 5, 6],
    O: [4, 5],
    T: [3, 4, 5],
    S: [3, 4, 5],
    Z: [3, 4, 5],
    J: [3, 4, 5],
    L: [3, 4, 5],
  };

  it.each(ALL_TETROMINOES)('spawns %s centered, rounding left', (tetromino) => {
    const columns = new Set(getPieceCells(createSpawnPiece(tetromino)).map((cell) => cell.column));
    expect([...columns].sort((first, second) => first - second)).toEqual(
      expectedColumns[tetromino],
    );
  });
});
