import { describe, expect, it } from 'vitest';
import { GameStatus } from '@/engine/index.ts';
import type { GameState } from '@/engine/index.ts';
import { SHAKE_AMPLITUDE } from '@/graphics/effects/impact.ts';
import { boardShakeOffset } from '@/render/boardShake.ts';

const SHAKE_ON = { screenShake: true };

const clearing = (
  lineCount: number,
  elapsedMilliseconds = 0,
  status: GameState['status'] = GameStatus.Playing,
): Pick<GameState, 'lineClear' | 'status'> => ({
  status,
  lineClear: {
    rowIndexes: Array.from({ length: lineCount }, (_row, index) => 20 + index),
    level: 1,
    elapsedMilliseconds,
    durationMilliseconds: 800,
  },
});

describe('boardShakeOffset', () => {
  it('knocks the board sideways as a big clear lands', () => {
    expect(boardShakeOffset(clearing(3), SHAKE_ON)).toBe(SHAKE_AMPLITUDE[3]);
    expect(boardShakeOffset(clearing(4), SHAKE_ON)).toBe(SHAKE_AMPLITUDE[4]);
  });

  it('keeps the board still for small clears and between clears', () => {
    expect(boardShakeOffset(clearing(1), SHAKE_ON)).toBe(0);
    expect(boardShakeOffset(clearing(2), SHAKE_ON)).toBe(0);
    expect(boardShakeOffset({ status: GameStatus.Playing, lineClear: null }, SHAKE_ON)).toBe(0);
  });

  it('comes to rest before the clear is over', () => {
    expect(boardShakeOffset(clearing(4, 400), SHAKE_ON)).toBe(0);
  });

  it('rests while paused and with shake turned off', () => {
    expect(boardShakeOffset(clearing(4, 0, GameStatus.Paused), SHAKE_ON)).toBe(0);
    expect(boardShakeOffset(clearing(4), { screenShake: false })).toBe(0);
  });
});
