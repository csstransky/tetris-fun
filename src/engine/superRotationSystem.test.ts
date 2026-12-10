import { describe, expect, it } from 'vitest';
import { createEmptyBoard } from '@/engine/board.ts';
import {
  getKickOffsets,
  getNextRotationState,
  isKicked,
  tryRotate,
} from '@/engine/superRotationSystem.ts';
import { boardFromRows } from '@/engine/testHelpers.ts';
import { RotationDirection, RotationState, Tetromino } from '@/engine/types.ts';
import type { ActivePiece } from '@/engine/types.ts';

describe('getNextRotationState', () => {
  it('cycles clockwise and counter-clockwise', () => {
    expect(getNextRotationState(RotationState.Spawn, RotationDirection.Clockwise)).toBe(
      RotationState.Right,
    );
    expect(getNextRotationState(RotationState.Left, RotationDirection.Clockwise)).toBe(
      RotationState.Spawn,
    );
    expect(getNextRotationState(RotationState.Spawn, RotationDirection.CounterClockwise)).toBe(
      RotationState.Left,
    );
  });
});

describe('getKickOffsets', () => {
  it('converts guideline (x, y-up) kicks to board offsets (rows grow downward)', () => {
    const tPiece: ActivePiece = {
      tetromino: Tetromino.T,
      rotation: RotationState.Spawn,
      position: { row: 0, column: 0 },
    };
    // Guideline 0 → R tests: (0,0) (-1,0) (-1,+1) (0,-2) (-1,-2)
    expect(getKickOffsets(tPiece, RotationDirection.Clockwise)).toEqual([
      { columnOffset: 0, rowOffset: 0 },
      { columnOffset: -1, rowOffset: 0 },
      { columnOffset: -1, rowOffset: -1 },
      { columnOffset: 0, rowOffset: 2 },
      { columnOffset: -1, rowOffset: 2 },
    ]);
  });

  it('uses the separate I-piece table', () => {
    const iPiece: ActivePiece = {
      tetromino: Tetromino.I,
      rotation: RotationState.Spawn,
      position: { row: 0, column: 0 },
    };
    // Guideline I 0 → R second test is (-2, 0)
    expect(getKickOffsets(iPiece, RotationDirection.Clockwise)[1]).toEqual({
      columnOffset: -2,
      rowOffset: 0,
    });
  });

  it('never kicks the O piece', () => {
    const oPiece: ActivePiece = {
      tetromino: Tetromino.O,
      rotation: RotationState.Spawn,
      position: { row: 0, column: 0 },
    };
    expect(getKickOffsets(oPiece, RotationDirection.Clockwise)).toHaveLength(1);
  });
});

describe('tryRotate', () => {
  it('rotates in place in open space without a kick', () => {
    const piece: ActivePiece = {
      tetromino: Tetromino.T,
      rotation: RotationState.Spawn,
      position: { row: 5, column: 4 },
    };
    const result = tryRotate(createEmptyBoard(), piece, RotationDirection.Clockwise);
    expect(result?.piece).toEqual({ ...piece, rotation: RotationState.Right });
    expect(result && isKicked(result.kickOffset)).toBe(false);
  });

  it('kicks a vertical I piece away from the right wall', () => {
    // Vertical I (state L) in the rightmost column: its cells are at bounding-box column 1.
    const piece: ActivePiece = {
      tetromino: Tetromino.I,
      rotation: RotationState.Left,
      position: { row: 5, column: 8 },
    };
    const result = tryRotate(createEmptyBoard(), piece, RotationDirection.Clockwise);
    expect(result).not.toBeNull();
    expect(result?.piece.rotation).toBe(RotationState.Spawn);
    expect(result && isKicked(result.kickOffset)).toBe(true);
    // L → 0 second test (+1, 0) would still poke out; third test (-2, 0) fits.
    expect(result?.kickOffset).toEqual({ columnOffset: -2, rowOffset: 0 });
  });

  it('kicks a T piece off the left wall', () => {
    // T in state R hugging the left wall: occupied columns 0–1 of the board.
    const piece: ActivePiece = {
      tetromino: Tetromino.T,
      rotation: RotationState.Right,
      position: { row: 5, column: -1 },
    };
    const result = tryRotate(createEmptyBoard(), piece, RotationDirection.Clockwise);
    expect(result?.kickOffset).toEqual({ columnOffset: 1, rowOffset: 0 });
  });

  it('returns null when every kick test is blocked', () => {
    const board = boardFromRows(Array.from({ length: 22 }, () => '###...####'));
    const piece: ActivePiece = {
      tetromino: Tetromino.I,
      rotation: RotationState.Right,
      position: { row: 5, column: 1 },
    };
    expect(tryRotate(board, piece, RotationDirection.Clockwise)).toBeNull();
  });
});
