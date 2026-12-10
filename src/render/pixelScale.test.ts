import { describe, expect, it } from 'vitest';
import { computeFitScale, computePrescale } from '@/render/pixelScale.ts';

const NATIVE = { width: 176, height: 336 };

describe('computeFitScale', () => {
  it('fills the space while keeping the shape', () => {
    expect(computeFitScale({ width: 800, height: 672 }, NATIVE, 1)).toBe(2);
  });

  it('counts device pixels, so high-density screens get bigger scales', () => {
    expect(computeFitScale({ width: 390, height: 700 }, NATIVE, 3)).toBe(6.25);
  });

  it('is limited by whichever side is tighter', () => {
    expect(computeFitScale({ width: 264, height: 5000 }, NATIVE, 1)).toBe(1.5);
  });

  it('returns 0 when there is no space', () => {
    expect(computeFitScale({ width: 0, height: 0 }, NATIVE, 2)).toBe(0);
  });
});

describe('computePrescale', () => {
  it('rounds up to the next whole number, so the final step only shrinks', () => {
    expect(computePrescale(1.8)).toBe(2);
  });

  it('keeps an exact whole-number scale as it is', () => {
    expect(computePrescale(3)).toBe(3);
  });

  it('never goes below 1', () => {
    expect(computePrescale(0.5)).toBe(1);
  });
});
