import { describe, expect, it } from 'vitest';
import {
  EFFECT_END_PROGRESS,
  IMPACT_END_PROGRESS,
  followThroughProgress,
  isFlashing,
  powerForLineCount,
  settleOffset,
  settleProgress,
  shakeOffset,
} from '@/graphics/effects/impact.ts';

describe('phases', () => {
  it('runs impact, follow-through and settle one after the other', () => {
    expect(followThroughProgress(IMPACT_END_PROGRESS)).toBe(0);
    expect(followThroughProgress(EFFECT_END_PROGRESS)).toBe(1);
    expect(settleProgress(EFFECT_END_PROGRESS)).toBe(0);
    expect(settleProgress(1)).toBe(1);
  });
});

describe('powerForLineCount', () => {
  it.each([
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 4],
    [5, 4],
  ])('gives %i lines power %i', (lines, power) => {
    expect(powerForLineCount(lines)).toBe(power);
  });
});

describe('shakeOffset', () => {
  it('keeps singles and doubles still', () => {
    for (let progress = 0; progress <= 1; progress += 0.01) {
      expect(shakeOffset(1, progress)).toBe(0);
      expect(shakeOffset(2, progress)).toBe(0);
    }
  });

  it.each([
    [3, 2],
    [4, 4],
  ] as const)(
    'swings both ways on %i lines, %i pixels at its widest, and dies away by the end of the impact',
    (power, widest) => {
      const offsets = Array.from({ length: 30 }, (_value, index) =>
        shakeOffset(power, (index / 30) * IMPACT_END_PROGRESS),
      );
      expect(Math.max(...offsets)).toBe(widest);
      expect(Math.min(...offsets)).toBeLessThan(0);
      expect(shakeOffset(power, IMPACT_END_PROGRESS)).toBe(0);
      expect(shakeOffset(power, 0.5)).toBe(0);
    },
  );
});

describe('isFlashing', () => {
  it('flashes only at the contact of a Tetris', () => {
    expect(isFlashing(4, 0)).toBe(true);
    expect(isFlashing(4, 50)).toBe(false);
    expect(isFlashing(3, 0)).toBe(false);
  });
});

describe('settleOffset', () => {
  it('slides a row down by a block per cleared row below it, ending exactly in place', () => {
    expect(settleOffset(2, EFFECT_END_PROGRESS)).toBe(0);
    expect(settleOffset(2, 1)).toBe(32);
    expect(settleOffset(0, 1)).toBe(0);
  });

  it('eases in, moving slowly at first', () => {
    expect(settleOffset(1, (EFFECT_END_PROGRESS + 1) / 2)).toBeLessThan(8);
  });
});
