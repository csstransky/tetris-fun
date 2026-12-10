import { describe, expect, it } from 'vitest';
import { HorizontalDirection } from '@/engine/index.ts';
import type { HandlingSettings } from '@/engine/index.ts';
import {
  INITIAL_AUTO_SHIFT,
  advanceAutoShift,
  getActiveDirection,
  pressDirection,
  releaseDirection,
} from '@/input/KeyboardInputSource.ts';
import type { AutoShiftState } from '@/input/KeyboardInputSource.ts';

const handling: HandlingSettings = {
  delayedAutoShiftMilliseconds: 167,
  autoRepeatRateMilliseconds: 33,
  softDropFactor: 20,
};

/** Advances in steps and returns the total moves produced. */
const holdFor = (state: AutoShiftState, ...steps: number[]): number => {
  let current = state;
  let moves = 0;
  for (const step of steps) {
    const advance = advanceAutoShift(current, step, handling);
    current = advance.state;
    moves += advance.moveCount;
  }
  return moves;
};

const holdingLeft = pressDirection(INITIAL_AUTO_SHIFT, HorizontalDirection.Left);

describe('delayed auto shift', () => {
  it('does not repeat before the delay and repeats exactly at it', () => {
    expect(holdFor(holdingLeft, 166)).toBe(0);
    expect(holdFor(holdingLeft, 167)).toBe(1);
    expect(holdFor(holdingLeft, 166, 1)).toBe(1);
  });

  it('repeats at the auto repeat rate after the delay', () => {
    expect(holdFor(holdingLeft, 167 + 33)).toBe(2);
    expect(holdFor(holdingLeft, 167 + 33 * 3)).toBe(4);
    // Same total time split into 16 ms frames gives the same result.
    expect(holdFor(holdingLeft, ...Array.from({ length: 17 }, () => 16))).toBe(
      holdFor(holdingLeft, 16 * 17),
    );
  });

  it('slides straight to the wall when the auto repeat rate is zero', () => {
    const instant = { ...handling, autoRepeatRateMilliseconds: 0 };
    expect(advanceAutoShift(holdingLeft, 167, instant).moveCount).toBe(Number.POSITIVE_INFINITY);
    const charged = advanceAutoShift(holdingLeft, 167, instant).state;
    expect(advanceAutoShift(charged, 16, instant).moveCount).toBe(0);
  });

  it('does nothing when no direction is held', () => {
    expect(advanceAutoShift(INITIAL_AUTO_SHIFT, 1000, handling).moveCount).toBe(0);
  });
});

describe('holding both directions', () => {
  it('lets the most recently pressed direction win', () => {
    const both = pressDirection(holdingLeft, HorizontalDirection.Right);
    expect(getActiveDirection(both)).toBe(HorizontalDirection.Right);
  });

  it('hands control back to the still-held direction and re-charges it', () => {
    const charged = advanceAutoShift(
      pressDirection(holdingLeft, HorizontalDirection.Right),
      300,
      handling,
    ).state;
    const releasedRight = releaseDirection(charged, HorizontalDirection.Right);
    expect(getActiveDirection(releasedRight)).toBe(HorizontalDirection.Left);
    expect(releasedRight.heldMilliseconds).toBe(0);
  });

  it('keeps the charge when the inactive direction is released', () => {
    const charged = advanceAutoShift(
      pressDirection(holdingLeft, HorizontalDirection.Right),
      300,
      handling,
    ).state;
    const releasedLeft = releaseDirection(charged, HorizontalDirection.Left);
    expect(getActiveDirection(releasedLeft)).toBe(HorizontalDirection.Right);
    expect(releasedLeft.heldMilliseconds).toBe(300);
  });
});
