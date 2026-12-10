import { describe, expect, it } from 'vitest';
import { computePixelScale } from '@/render/pixelScale.ts';

const NATIVE = { width: 176, height: 336 };

describe('computePixelScale', () => {
  it('picks the largest whole scale that fits', () => {
    expect(computePixelScale({ width: 800, height: 1000 }, NATIVE, 1)).toBe(2);
  });

  it('counts device pixels, so high-density screens get bigger scales', () => {
    expect(computePixelScale({ width: 390, height: 700 }, NATIVE, 3)).toBe(6);
  });

  it('is limited by whichever side is tighter', () => {
    expect(computePixelScale({ width: 400, height: 5000 }, NATIVE, 1)).toBe(2);
  });

  it('shrinks smoothly when not even one device pixel per art pixel fits', () => {
    expect(computePixelScale({ width: 88, height: 1000 }, NATIVE, 1)).toBe(0.5);
  });

  it('returns 0 when there is no space', () => {
    expect(computePixelScale({ width: 0, height: 0 }, NATIVE, 2)).toBe(0);
  });
});
