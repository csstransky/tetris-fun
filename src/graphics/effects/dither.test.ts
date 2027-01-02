import { describe, expect, it } from 'vitest';
import { DITHER_LEVELS, ditherLevel, isPixelDrawn } from '@/graphics/effects/dither.ts';

const pixelsDrawnInTile = (level: number): number => {
  let count = 0;
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 4; x += 1) {
      count += isPixelDrawn(x, y, level) ? 1 : 0;
    }
  }
  return count;
};

describe('ordered dither', () => {
  it('draws exactly as many pixels of each 4×4 tile as the level says', () => {
    for (let level = 0; level <= DITHER_LEVELS; level += 1) {
      expect(pixelsDrawnInTile(level)).toBe(level);
    }
  });

  it('keeps every pixel of a level at the levels above it, so fades never flicker', () => {
    for (let level = 1; level < DITHER_LEVELS; level += 1) {
      for (let y = 0; y < 4; y += 1) {
        for (let x = 0; x < 4; x += 1) {
          if (isPixelDrawn(x, y, level)) {
            expect(isPixelDrawn(x, y, level + 1)).toBe(true);
          }
        }
      }
    }
  });

  it('repeats every 4 pixels, negative positions included', () => {
    expect(isPixelDrawn(-3, -2, 5)).toBe(isPixelDrawn(1, 2, 5));
    expect(isPixelDrawn(9, 6, 5)).toBe(isPixelDrawn(1, 2, 5));
  });

  it('rounds and clamps coverage to a level', () => {
    expect(ditherLevel(0)).toBe(0);
    expect(ditherLevel(0.5)).toBe(8);
    expect(ditherLevel(2)).toBe(DITHER_LEVELS);
    expect(ditherLevel(-1)).toBe(0);
  });
});
